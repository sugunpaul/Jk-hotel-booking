import { Router } from 'express';
import {
  checkAvailability,
  createRoom,
  deleteRoom,
  getRoom,
  listRooms,
  updateRoom,
} from '../controllers/roomController';
import { adminOnly, optionalAuth, protect } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, listRooms);
router.get('/:id', getRoom);
router.get('/:id/availability', checkAvailability);

router.post('/', protect, adminOnly, createRoom);
router.put('/:id', protect, adminOnly, updateRoom);
router.delete('/:id', protect, adminOnly, deleteRoom);

export default router;
