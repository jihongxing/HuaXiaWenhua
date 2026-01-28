import { diskStorage } from 'multer';
import { extname } from 'path';
import { BadRequestException } from '@nestjs/common';

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

const ALLOWED_MIME_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  video: ['video/mp4', 'video/webm', 'video/ogg'],
  audio: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
};

export const multerConfig = {
  storage: diskStorage({
    destination: (req, file, cb) => {
      let folder = 'others';
      if (file.mimetype.startsWith('image/')) folder = 'images';
      else if (file.mimetype.startsWith('video/')) folder = 'videos';
      else if (file.mimetype.startsWith('audio/')) folder = 'audios';
      
      cb(null, `./uploads/${folder}`);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
    },
  }),
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
  fileFilter: (req, file, cb) => {
    const allAllowedTypes = [
      ...ALLOWED_MIME_TYPES.image,
      ...ALLOWED_MIME_TYPES.video,
      ...ALLOWED_MIME_TYPES.audio,
    ];

    if (!allAllowedTypes.includes(file.mimetype)) {
      return cb(
        new BadRequestException(
          `不支持的文件类型: ${file.mimetype}。仅支持图片、视频和音频文件。`
        ),
        false,
      );
    }

    cb(null, true);
  },
};
