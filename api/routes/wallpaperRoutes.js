/**
 * Wallpaper Routes
 * Handles regular wallpaper endpoints
 */

const express = require('express');
const router = express.Router();
const WallpaperController = require('../controllers/wallpaperController');
const wallpaperController = new WallpaperController();
const { validateRequest, schemas } = require('../middleware/validation');
const { authenticateToken } = require('../middleware/auth');

/**
 * @swagger
 * /api/v1/wallpapers:
 *   get:
 *     summary: Get wallpapers
 *     description: Retrieve wallpapers from all categories with optional filtering
 *     tags: [Wallpapers]
 *     parameters:
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/Offset'
 *       - $ref: '#/components/parameters/Source'
 *       - $ref: '#/components/parameters/Featured'
 *       - name: category
 *         in: query
 *         description: Filter by category name
 *         required: false
 *         schema:
 *           type: string
 *           example: nature
 *     responses:
 *       200:
 *         description: Successfully retrieved wallpapers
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
 *                             $ref: '#/components/schemas/Wallpaper'
 *                         pagination:
 *                           $ref: '#/components/schemas/Pagination'
 *                         filters:
 *                           type: object
 *                           properties:
 *                             category:
 *                               type: string
 *                             source:
 *                               type: string
 *                             featured:
 *                               type: boolean
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/', 
  validateRequest(schemas.getWallpapers),
  wallpaperController.getWallpapers
);

/**
 * @swagger
 * /api/v1/wallpapers/featured:
 *   get:
 *     summary: Get featured wallpapers
 *     description: Retrieve only featured wallpapers
 *     tags: [Wallpapers]
 *     parameters:
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/Offset'
 *       - $ref: '#/components/parameters/Source'
 *     responses:
 *       200:
 *         description: Successfully retrieved featured wallpapers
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
 *                             $ref: '#/components/schemas/Wallpaper'
 *                         pagination:
 *                           $ref: '#/components/schemas/Pagination'
 *                         filters:
 *                           type: object
 *                           properties:
 *                             featured:
 *                               type: boolean
 *                               example: true
 *                             source:
 *                               type: string
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/featured',
  validateRequest(schemas.getWallpapers),
  wallpaperController.getFeaturedWallpapers
);

/**
 * @swagger
 * /api/v1/wallpapers/search:
 *   get:
 *     summary: Search wallpapers
 *     description: Search wallpapers by query string
 *     tags: [Wallpapers]
 *     parameters:
 *       - name: q
 *         in: query
 *         description: Search query
 *         required: true
 *         schema:
 *           type: string
 *           example: mountain
 *       - $ref: '#/components/parameters/Limit'
 *       - $ref: '#/components/parameters/Offset'
 *       - $ref: '#/components/parameters/Source'
 *     responses:
 *       200:
 *         description: Successfully searched wallpapers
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
 *                             $ref: '#/components/schemas/Wallpaper'
 *                         query:
 *                           type: string
 *                           example: mountain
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
router.get('/search',
  validateRequest(schemas.getWallpapers),
  wallpaperController.searchWallpapers
);

/**
 * @swagger
 * /api/v1/wallpapers/{id}:
 *   get:
 *     summary: Get wallpaper by ID
 *     description: Retrieve a specific wallpaper by its ID
 *     tags: [Wallpapers]
 *     parameters:
 *       - $ref: '#/components/parameters/WallpaperId'
 *     responses:
 *       200:
 *         description: Successfully retrieved wallpaper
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
 *                         wallpaper:
 *                           $ref: '#/components/schemas/Wallpaper'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.get('/:id',
  wallpaperController.getWallpaperById
);

/**
 * @swagger
 * /api/v1/wallpapers/download:
 *   post:
 *     summary: Download new wallpapers
 *     description: Download and add new wallpapers to the collection
 *     tags: [Wallpapers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - category
 *             properties:
 *               category:
 *                 type: string
 *                 description: Category name
 *                 example: nature
 *               keyword:
 *                 type: string
 *                 description: Search keyword
 *                 example: mountain landscape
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
 *         description: Successfully downloaded wallpapers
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
 *                           example: Wallpapers downloaded and uploaded successfully
 *                         results:
 *                           type: object
 *                           properties:
 *                             total:
 *                               type: integer
 *                             successful:
 *                               type: integer
 *                             failed:
 *                               type: integer
 *                             skipped:
 *                               type: integer
 *                         wallpapers:
 *                           type: array
 *                           items:
 *                             type: object
 *                             properties:
 *                               id:
 *                                 type: string
 *                               fileName:
 *                                 type: string
 *                               category:
 *                                 type: string
 *                               source:
 *                                 type: string
 *                               photographer:
 *                                 type: string
 *                               downloadUrl:
 *                                 type: string
 *                               thumbnailUrl:
 *                                 type: string
 *       400:
 *         $ref: '#/components/responses/BadRequest'
 *       500:
 *         $ref: '#/components/responses/InternalServerError'
 */
router.post('/download',
  authenticateToken,
  validateRequest(schemas.downloadWallpapers),
  wallpaperController.downloadWallpapers
);

module.exports = router;
