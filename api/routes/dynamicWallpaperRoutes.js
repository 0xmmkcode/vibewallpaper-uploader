/**
 * Dynamic Wallpaper Routes
 * Handles time-based wallpaper endpoints
 */

const express = require('express');
const router = express.Router();
const DynamicWallpaperController = require('../controllers/dynamicWallpaperController');
const dynamicWallpaperController = new DynamicWallpaperController();
const { validateRequest, schemas } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

/**
 * @swagger
 * /api/v1/dynamic-wallpapers:
 *   get:
 *     summary: Get current time period wallpapers
 *     description: Retrieve wallpapers for the current time period (auto-detected)
 *     tags: [Dynamic Wallpapers]
 *     parameters:
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/Offset'
 *       - $ref: '#/components/parameters/Source'
 *     responses:
 *       200:
 *         description: Successfully retrieved current time period wallpapers
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         wallpapers:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/DynamicWallpaper'
 *                         timeInfo:
 *                           $ref: '#/components/schemas/TimePeriod'
 *                         pagination:
 *                           $ref: '#/components/schemas/Pagination'
 *                         filters:
 *                           type: object
 *                           properties:
 *                             source:
 *                               type: string
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/',
  validateRequest(schemas.getDynamicWallpapers),
  dynamicWallpaperController.getCurrentTimeWallpapers
);

/**
 * @swagger
 * /api/v1/dynamic-wallpapers/info:
 *   get:
 *     summary: Get time period information
 *     description: Retrieve information about all time periods and current time
 *     tags: [Dynamic Wallpapers]
 *     responses:
 *       200:
 *         description: Successfully retrieved time period information
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         timePeriods:
 *                           type: object
 *                           additionalProperties:
 *                             $ref: '#/components/schemas/TimePeriod'
 *                         currentTime:
 *                           type: object
 *                           properties:
 *                             period:
 *                               type: integer
 *                               example: 1
 *                             name:
 *                               type: string
 *                               example: morning
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/info',
  dynamicWallpaperController.getTimePeriodInfo
);

/**
 * @swagger
 * /api/v1/dynamic-wallpapers/all:
 *   get:
 *     summary: Get all time periods
 *     description: Retrieve wallpapers from all time periods
 *     tags: [Dynamic Wallpapers]
 *     parameters:
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/Offset'
 *       - $ref: '#/components/parameters/Source'
 *     responses:
 *       200:
 *         description: Successfully retrieved all time periods
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         timePeriods:
 *                           type: object
 *                           additionalProperties:
 *                             type: object
 *                             properties:
 *                               timeInfo:
 *                                 $ref: '#/components/schemas/TimePeriod'
 *                               wallpapers:
 *                                 type: array
 *                                 items:
 *                                   $ref: '#/components/schemas/DynamicWallpaper'
 *                               count:
 *                                 type: integer
 *                         pagination:
 *                           $ref: '#/components/schemas/Pagination'
 *                         filters:
 *                           type: object
 *                           properties:
 *                             source:
 *                               type: string
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/all',
  validateRequest(schemas.getDynamicWallpapers),
  dynamicWallpaperController.getAllTimePeriods
);

/**
 * @swagger
 * /api/v1/dynamic-wallpapers/{timePeriod}:
 *   get:
 *     summary: Get wallpapers for specific time period
 *     description: Retrieve wallpapers for a specific time period (1=morning, 2=afternoon, 3=evening, 4=night)
 *     tags: [Dynamic Wallpapers]
 *     parameters:
 *       - $ref: '#/components/parameters/TimePeriod'
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/Offset'
 *       - $ref: '#/components/parameters/Source'
 *       - name: keyword
 *         in: query
 *         description: Filter by keyword
 *         required: false
 *         schema:
 *           type: string
 *           example: sunrise
 *     responses:
 *       200:
 *         description: Successfully retrieved time period wallpapers
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         wallpapers:
 *                           type: array
 *                           items:
 *                             $ref: '#/components/schemas/DynamicWallpaper'
 *                         timeInfo:
 *                           $ref: '#/components/schemas/TimePeriod'
 *                         pagination:
 *                           $ref: '#/components/schemas/Pagination'
 *                         filters:
 *                           type: object
 *                           properties:
 *                             source:
 *                               type: string
 *                             keyword:
 *                               type: string
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:timePeriod',
  validateRequest(schemas.getDynamicWallpapers),
  dynamicWallpaperController.getTimePeriodWallpapers
);

/**
 * @swagger
 * /api/v1/dynamic-wallpapers/{timePeriod}/download:
 *   post:
 *     summary: Download wallpapers for time period
 *     description: Download and add new wallpapers for a specific time period
 *     tags: [Dynamic Wallpapers]
 *     parameters:
 *       - $ref: '#/components/parameters/TimePeriod'
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               maxImages:
 *                 type: integer
 *                 description: Maximum number of images to download
 *                 minimum: 1
 *                 maximum: 50
 *                 default: 10
 *               source:
 *                 type: string
 *                 enum: [pexels, pixabay, both]
 *                 description: Image source
 *                 default: both
 *     responses:
 *       200:
 *         description: Successfully downloaded wallpapers for time period
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/Success'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: object
 *                       properties:
 *                         message:
 *                           type: string
 *                           example: Wallpapers downloaded successfully for morning
 *                         timeInfo:
 *                           $ref: '#/components/schemas/TimePeriod'
 *                         settings:
 *                           type: object
 *                           properties:
 *                             maxImagesPerSource:
 *                               type: integer
 *                             source:
 *                               type: string
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/:timePeriod/download',
  authenticateToken,
  validateRequest(schemas.downloadWallpapers),
  dynamicWallpaperController.downloadTimePeriodWallpapers
);

module.exports = router;
