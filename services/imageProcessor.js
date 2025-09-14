const sharp = require('sharp');
const fs = require('fs-extra');
const path = require('path');

class ImageProcessor {
  constructor() {
    this.thumbnailSizes = {
      small: { width: 300, height: 300 },
      medium: { width: 600, height: 600 },
      large: { width: 1200, height: 1200 }
    };
  }

  /**
   * Generate thumbnail from an image
   * @param {string} inputPath - Path to the original image
   * @param {string} outputDir - Directory to save the thumbnail
   * @param {string} size - Thumbnail size (small, medium, large)
   * @returns {Promise<string>} Path to the generated thumbnail
   */
  async generateThumbnail(inputPath, outputDir, size = 'small') {
    try {
      const sizeConfig = this.thumbnailSizes[size];
      if (!sizeConfig) {
        throw new Error(`Invalid thumbnail size: ${size}`);
      }

      // Ensure output directory exists
      await fs.ensureDir(outputDir);

      // Generate filename
      const originalName = path.basename(inputPath, path.extname(inputPath));
      const thumbnailName = `${originalName}_thumb_${size}.jpg`;
      const thumbnailPath = path.join(outputDir, thumbnailName);

      // Generate thumbnail
      await sharp(inputPath)
        .resize(sizeConfig.width, sizeConfig.height, {
          fit: 'cover',
          position: 'center'
        })
        .jpeg({ quality: 85 })
        .toFile(thumbnailPath);

      console.log(`Generated thumbnail: ${thumbnailName}`);
      return thumbnailPath;

    } catch (error) {
      console.error(`Failed to generate thumbnail for ${inputPath}:`, error.message);
      throw error;
    }
  }

  /**
   * Generate multiple thumbnail sizes
   * @param {string} inputPath - Path to the original image
   * @param {string} outputDir - Directory to save thumbnails
   * @param {Array} sizes - Array of sizes to generate
   * @returns {Promise<Array>} Array of thumbnail paths
   */
  async generateMultipleThumbnails(inputPath, outputDir, sizes = ['small']) {
    const thumbnails = [];

    for (const size of sizes) {
      try {
        const thumbnailPath = await this.generateThumbnail(inputPath, outputDir, size);
        thumbnails.push({
          size,
          path: thumbnailPath,
          filename: path.basename(thumbnailPath)
        });
      } catch (error) {
        console.warn(`Failed to generate ${size} thumbnail:`, error.message);
      }
    }

    return thumbnails;
  }

  /**
   * Get image metadata
   * @param {string} imagePath - Path to the image
   * @returns {Promise<Object>} Image metadata
   */
  async getImageMetadata(imagePath) {
    try {
      const metadata = await sharp(imagePath).metadata();
      return {
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        size: metadata.size,
        density: metadata.density,
        hasAlpha: metadata.hasAlpha,
        channels: metadata.channels
      };
    } catch (error) {
      console.error(`Failed to get metadata for ${imagePath}:`, error.message);
      return null;
    }
  }

  /**
   * Resize image to specific dimensions
   * @param {string} inputPath - Path to the original image
   * @param {string} outputPath - Path to save the resized image
   * @param {number} width - Target width
   * @param {number} height - Target height
   * @param {Object} options - Resize options
   * @returns {Promise<string>} Path to the resized image
   */
  async resizeImage(inputPath, outputPath, width, height, options = {}) {
    try {
      const defaultOptions = {
        fit: 'cover',
        position: 'center',
        quality: 85
      };

      const resizeOptions = { ...defaultOptions, ...options };

      await sharp(inputPath)
        .resize(width, height, {
          fit: resizeOptions.fit,
          position: resizeOptions.position
        })
        .jpeg({ quality: resizeOptions.quality })
        .toFile(outputPath);

      console.log(`Resized image: ${path.basename(outputPath)}`);
      return outputPath;

    } catch (error) {
      console.error(`Failed to resize image ${inputPath}:`, error.message);
      throw error;
    }
  }

  /**
   * Validate if file is a supported image format
   * @param {string} filePath - Path to the file
   * @returns {Promise<boolean>} True if supported image format
   */
  async isSupportedImage(filePath) {
    try {
      const metadata = await sharp(filePath).metadata();
      const supportedFormats = ['jpeg', 'jpg', 'png', 'webp', 'tiff', 'gif'];
      return supportedFormats.includes(metadata.format);
    } catch (error) {
      return false;
    }
  }

  /**
   * Get optimal thumbnail size based on original image dimensions
   * @param {number} originalWidth - Original image width
   * @param {number} originalHeight - Original image height
   * @returns {string} Recommended thumbnail size
   */
  getOptimalThumbnailSize(originalWidth, originalHeight) {
    const minDimension = Math.min(originalWidth, originalHeight);
    
    if (minDimension >= 1200) return 'large';
    if (minDimension >= 600) return 'medium';
    return 'small';
  }
}

module.exports = ImageProcessor;
