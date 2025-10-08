/**
 * Swagger/OpenAPI Configuration
 */

const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'VibeWallpaper API',
      version: '1.0.0',
      description: 'A comprehensive REST API for managing dynamic wallpapers and regular wallpapers with time-based organization',
      contact: {
        name: 'VibeWallpaper Team',
        email: 'support@vibewallpaper.com'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Development server'
      },
      {
        url: 'https://api.vibewallpaper.com',
        description: 'Production server'
      }
    ],
    components: {
      schemas: {
        Wallpaper: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Unique wallpaper identifier',
              example: 'pexels_123456'
            },
            title: {
              type: 'string',
              description: 'Wallpaper title',
              example: 'Beautiful Mountain Landscape'
            },
            description: {
              type: 'string',
              description: 'Wallpaper description',
              example: 'Stunning mountain view at sunset'
            },
            photographer: {
              type: 'string',
              description: 'Photographer name',
              example: 'John Doe'
            },
            photographerUrl: {
              type: 'string',
              description: 'Photographer profile URL',
              example: 'https://pexels.com/@johndoe'
            },
            category: {
              type: 'string',
              description: 'Wallpaper category',
              example: 'nature'
            },
            tags: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Wallpaper tags',
              example: ['mountain', 'landscape', 'sunset']
            },
            width: {
              type: 'integer',
              description: 'Image width in pixels',
              example: 1920
            },
            height: {
              type: 'integer',
              description: 'Image height in pixels',
              example: 1080
            },
            downloadUrl: {
              type: 'string',
              description: 'Direct download URL',
              example: 'https://storage.googleapis.com/...'
            },
            thumbnailUrl: {
              type: 'string',
              description: 'Thumbnail image URL',
              example: 'https://storage.googleapis.com/...'
            },
            blurHash: {
              type: 'string',
              description: 'BlurHash for progressive loading',
              example: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4'
            },
            source: {
              type: 'string',
              enum: ['pexels', 'pixabay'],
              description: 'Image source',
              example: 'pexels'
            },
            color: {
              type: 'string',
              description: 'Dominant color hex code',
              example: '#FF6B6B'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp',
              example: '2024-01-15T10:30:00.000Z'
            },
            downloadCount: {
              type: 'integer',
              description: 'Number of downloads',
              example: 0
            },
            visitCount: {
              type: 'integer',
              description: 'Number of views',
              example: 1
            },
            isFeatured: {
              type: 'boolean',
              description: 'Whether the wallpaper is featured',
              example: false
            }
          }
        },
        DynamicWallpaper: {
          allOf: [
            { $ref: '#/components/schemas/Wallpaper' },
            {
              type: 'object',
              properties: {
                timePeriod: {
                  type: 'integer',
                  minimum: 1,
                  maximum: 4,
                  description: 'Time period (1=morning, 2=afternoon, 3=evening, 4=night)',
                  example: 1
                },
                timePeriodName: {
                  type: 'string',
                  enum: ['morning', 'afternoon', 'evening', 'night'],
                  description: 'Time period name',
                  example: 'morning'
                },
                keyword: {
                  type: 'string',
                  description: 'Search keyword used to find this wallpaper',
                  example: 'sunrise'
                }
              }
            }
          ]
        },
        Category: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'Category identifier',
              example: 'nature'
            },
            name: {
              type: 'string',
              description: 'Category display name',
              example: 'Nature'
            },
            description: {
              type: 'string',
              description: 'Category description',
              example: 'Beautiful nature wallpapers and photos'
            },
            photoCount: {
              type: 'integer',
              description: 'Number of photos in this category',
              example: 150
            },
            color: {
              type: 'string',
              description: 'Category color hex code',
              example: '#4ECDC4'
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              description: 'Creation timestamp'
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              description: 'Last update timestamp'
            }
          }
        },
        TimePeriod: {
          type: 'object',
          properties: {
            period: {
              type: 'integer',
              minimum: 1,
              maximum: 4,
              description: 'Time period number',
              example: 1
            },
            name: {
              type: 'string',
              enum: ['morning', 'afternoon', 'evening', 'night'],
              description: 'Time period name',
              example: 'morning'
            },
            description: {
              type: 'string',
              description: 'Time period description',
              example: 'Beautiful morning and sunrise wallpapers'
            },
            keywords: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'Search keywords for this time period',
              example: ['sunrise', 'morning light', 'dawn']
            },
            timeRange: {
              type: 'string',
              description: 'Time range for this period',
              example: '6:00-12:00'
            }
          }
        },
        Pagination: {
          type: 'object',
          properties: {
            limit: {
              type: 'integer',
              description: 'Number of items per page',
              example: 20
            },
            offset: {
              type: 'integer',
              description: 'Number of items to skip',
              example: 0
            },
            total: {
              type: 'integer',
              description: 'Total number of items',
              example: 100
            },
            hasMore: {
              type: 'boolean',
              description: 'Whether there are more items available',
              example: true
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'boolean',
              description: 'Error flag',
              example: true
            },
            message: {
              type: 'string',
              description: 'Error message',
              example: 'Validation error'
            },
            status: {
              type: 'integer',
              description: 'HTTP status code',
              example: 400
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Error timestamp'
            },
            details: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: {
                    type: 'string',
                    description: 'Field name with error'
                  },
                  message: {
                    type: 'string',
                    description: 'Field-specific error message'
                  }
                }
              },
              description: 'Detailed error information'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              description: 'Success flag',
              example: true
            },
            data: {
              type: 'object',
              description: 'Response data'
            },
            timestamp: {
              type: 'string',
              format: 'date-time',
              description: 'Response timestamp'
            }
          }
        }
      },
      parameters: {
        Limit: {
          name: 'limit',
          in: 'query',
          description: 'Number of items to return (1-100)',
          required: false,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            default: 20
          }
        },
        Offset: {
          name: 'offset',
          in: 'query',
          description: 'Number of items to skip',
          required: false,
          schema: {
            type: 'integer',
            minimum: 0,
            default: 0
          }
        },
        Source: {
          name: 'source',
          in: 'query',
          description: 'Filter by image source',
          required: false,
          schema: {
            type: 'string',
            enum: ['pexels', 'pixabay', 'all'],
            default: 'all'
          }
        },
        Featured: {
          name: 'featured',
          in: 'query',
          description: 'Filter by featured status',
          required: false,
          schema: {
            type: 'boolean'
          }
        },
        TimePeriod: {
          name: 'timePeriod',
          in: 'path',
          description: 'Time period (1=morning, 2=afternoon, 3=evening, 4=night)',
          required: true,
          schema: {
            type: 'integer',
            minimum: 1,
            maximum: 4
          }
        },
        CategoryId: {
          name: 'id',
          in: 'path',
          description: 'Category identifier',
          required: true,
          schema: {
            type: 'string'
          }
        },
        WallpaperId: {
          name: 'id',
          in: 'path',
          description: 'Wallpaper identifier',
          required: true,
          schema: {
            type: 'string'
          }
        }
      },
      responses: {
        BadRequest: {
          description: 'Bad Request - Validation error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                error: true,
                message: 'Validation error',
                status: 400,
                timestamp: '2024-01-15T10:30:00.000Z',
                details: [
                  {
                    field: 'limit',
                    message: '"limit" must be a number'
                  }
                ]
              }
            }
          }
        },
        NotFound: {
          description: 'Not Found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                error: true,
                message: 'Wallpaper not found',
                status: 404,
                timestamp: '2024-01-15T10:30:00.000Z'
              }
            }
          }
        },
        TooManyRequests: {
          description: 'Too Many Requests - Rate limit exceeded',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                error: true,
                message: 'Too many requests from this IP, please try again later.',
                status: 429,
                timestamp: '2024-01-15T10:30:00.000Z'
              }
            }
          }
        },
        InternalServerError: {
          description: 'Internal Server Error',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              },
              example: {
                error: true,
                message: 'Internal Server Error',
                status: 500,
                timestamp: '2024-01-15T10:30:00.000Z'
              }
            }
          }
        }
      }
    },
    tags: [
      {
        name: 'Health',
        description: 'Health check and server status'
      },
      {
        name: 'Wallpapers',
        description: 'Regular wallpaper operations'
      },
      {
        name: 'Dynamic Wallpapers',
        description: 'Time-based wallpaper operations'
      },
      {
        name: 'Categories',
        description: 'Category management operations'
      }
    ]
  },
  apis: [
    './api/routes/*.js',
    './api/controllers/*.js'
  ]
};

const specs = swaggerJsdoc(options);

module.exports = specs;
