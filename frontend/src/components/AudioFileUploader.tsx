import React, { useRef, useState } from 'react';
import { 
  Box, 
  Button, 
  VStack, 
  Text, 
  useToast, 
  Progress, 
  HStack, 
  Icon,
  useColorModeValue
} from '@chakra-ui/react';
import { FaUpload, FaFileAudio, FaTimes } from 'react-icons/fa';
import api from '../config/api';
import { handleApiError } from '../utils/errorHandler';

interface AudioFileUploaderProps {
  onAnalysisComplete: (analysis: any) => void;
  sessionType?: string;
  topic?: string;
}

export const AudioFileUploader: React.FC<AudioFileUploaderProps> = ({
  onAnalysisComplete,
  sessionType = 'practice',
  topic = 'general'
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toast = useToast();
  
  const borderColor = useColorModeValue('gray.300', 'gray.600');
  const hoverBorderColor = useColorModeValue('blue.400', 'blue.300');
  const bgColor = useColorModeValue('white', 'gray.800');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check if the file is an audio file
      if (!file.type.startsWith('audio/')) {
        toast({
          title: 'Invalid file type',
          description: 'Please upload an audio file',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    // Append the file with the correct field name that matches the backend
    formData.append('file', selectedFile);
    formData.append('session_type', sessionType);
    formData.append('topic', topic);

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Create a custom config for the upload
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent: ProgressEvent) => {
          if (progressEvent.lengthComputable) {
            const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setUploadProgress(progress);
          }
        },
      };

      // Make the request using the configured api instance
      const response = await api.post('/analyze-audio', formData, config);

      // Call the analysis complete callback if provided
      if (onAnalysisComplete) {
        onAnalysisComplete(response.data);
      }
      
      toast({
        title: 'Analysis complete',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      handleApiError(error, 'Failed to analyze audio', toast);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <VStack spacing={4} width="100%">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="audio/*"
        style={{ display: 'none' }}
      />
      
      {!selectedFile ? (
        <Box
          border="2px dashed"
          borderColor={borderColor}
          borderRadius="md"
          p={6}
          textAlign="center"
          width="100%"
          cursor="pointer"
          _hover={{ borderColor: hoverBorderColor }}
          onClick={() => fileInputRef.current?.click()}
        >
          <VStack spacing={3}>
            <Icon as={FaUpload} boxSize={8} />
            <Text fontWeight="medium">Click to select an audio file</Text>
            <Text fontSize="sm" color="gray.500">
              Supported formats: MP3, WAV, OGG, etc.
            </Text>
          </VStack>
        </Box>
      ) : (
        <Box
          border="1px solid"
          borderColor={borderColor}
          borderRadius="md"
          p={4}
          width="100%"
          bg={bgColor}
        >
          <HStack justifyContent="space-between" width="100%">
            <HStack>
              <Icon as={FaFileAudio} boxSize={5} />
              <VStack align="start" spacing={0}>
                <Text fontWeight="medium">{selectedFile.name}</Text>
                <Text fontSize="sm" color="gray.500">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </Text>
              </VStack>
            </HStack>
            <Button
              size="sm"
              variant="ghost"
              colorScheme="red"
              onClick={removeFile}
              isDisabled={isUploading}
            >
              <Icon as={FaTimes} />
            </Button>
          </HStack>
          
          {isUploading && (
            <Box mt={4}>
              <Progress
                value={uploadProgress}
                size="sm"
                colorScheme="blue"
                borderRadius="full"
                mb={2}
              />
              <Text fontSize="sm" textAlign="center">
                Uploading: {uploadProgress}%
              </Text>
            </Box>
          )}
        </Box>
      )}

      <Button
        colorScheme="blue"
        leftIcon={<FaUpload />}
        onClick={handleUpload}
        isLoading={isUploading}
        loadingText="Analyzing..."
        isDisabled={!selectedFile || isUploading}
        width="100%"
      >
        Analyze Audio
      </Button>
    </VStack>
  );
};

export default AudioFileUploader;
