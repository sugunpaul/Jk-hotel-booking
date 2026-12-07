import { Router } from 'express';
import {
  allBookings,
  cancelBooking,
  createBooking,
  myBookings,
  updateBookingStatus,
} from '../controllers/bookingController';
import { adminOnly, protect } from '../middleware/auth';

const router = Router();

router.use(protect);

router.post('/', createBooking);
router.get('/me', myBookings);
router.patch('/:id/cancel', cancelBooking);

router.get('/', adminOnly, allBookings);
router.patch('/:id/status', adminOnly, updateBookingStatus);

export default router;
