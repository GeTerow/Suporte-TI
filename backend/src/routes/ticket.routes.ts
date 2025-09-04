import { Router, RequestHandler } from 'express';
import { 
    createTicket, 
    getTickets, 
    updateTicketStatus,
    deleteTicket,
    pruneTicketsByCount,
    pruneTicketsByDate,
    markTicketAsRead,
    uploadAttachment,
    sendEmailNotification 
} from '../controllers/ticket.controller.js';
import { getCommentsForTicket, addCommentToTicket } from '../controllers/comment.controller.js';
import { protect } from '../middleware/auth.middleware.js';
import { upload } from '../middleware/upload.middleware.js';

const router = Router();

// GET
router.get('/', protect as RequestHandler, getTickets as RequestHandler);
router.get('/:id/comments', protect as RequestHandler, getCommentsForTicket as RequestHandler);

// POST
router.post('/', protect as RequestHandler, createTicket as RequestHandler);
router.post('/:id/comments', protect as RequestHandler, addCommentToTicket as RequestHandler);
router.post(
    '/:id/upload-attachment',
    protect as RequestHandler,
    upload.single('attachment'), 
    uploadAttachment as RequestHandler
);
router.post('/:id/send-email', protect as RequestHandler, sendEmailNotification as RequestHandler);

// PATCH
router.patch('/:id/status', protect as RequestHandler, updateTicketStatus as RequestHandler);
router.patch('/:id/mark-read', protect as RequestHandler, markTicketAsRead as RequestHandler); // Nova rota

// DELETE
router.delete('/prune/by-count', protect as RequestHandler, pruneTicketsByCount as RequestHandler);
router.delete('/prune/by-date', protect as RequestHandler, pruneTicketsByDate as RequestHandler);
router.delete('/:id', protect as RequestHandler, deleteTicket as RequestHandler);

export default router;