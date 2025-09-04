import multer, { FileFilterCallback } from 'multer';
import path from 'path';
import { Request } from 'express';
import { AuthenticatedRequest } from './auth.middleware.js';
import { publicDir } from '../paths.js';

type DestinationCallback = (error: Error | null, destination: string) => void;
type FileNameCallback = (error: Error | null, filename: string) => void;

const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: DestinationCallback) => {
    let uploadPath: string;
    

    if (req.originalUrl.includes('upload-avatar')) {
      uploadPath = path.join(publicDir, 'avatars');
    } else if (req.originalUrl.includes('upload-attachment')) {
      uploadPath = path.join(publicDir, 'ticket_attachments');
    } else {
      return cb(new Error('Rota de upload inválida'), '');
    }

    cb(null, uploadPath);
  },
  filename: (req: Request, file: Express.Multer.File, cb: FileNameCallback) => {
    const user = (req as AuthenticatedRequest).user;
    if (!user) {
      return cb(new Error('Usuário não autenticado, não é possível salvar o arquivo.'), '');
    }
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ticketId = req.params.id || 'new';
    const prefix = `${user.username}-${ticketId}`;
    cb(null, prefix + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req: Request, file: Express.Multer.File, cb: FileFilterCallback) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

export const upload = multer({ 
    storage: storage, 
    fileFilter: fileFilter, 
    limits: { fileSize: 5 * 1024 * 1024 } // Limite de 5MB para imagens
});