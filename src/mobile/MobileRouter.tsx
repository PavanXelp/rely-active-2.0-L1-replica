import { Navigate, Route, Routes } from 'react-router-dom'
import MobileLayout from '@/mobile/layouts/MobileLayout'
import Dashboard from '@/pages/Dashboard'
import EventDetailPage from '@/pages/Events/EventDetail'
import EventsPage from '@/pages/Events'
import CreateEventPage from '@/pages/Events/book/CreateEvent'
import VenueDetailsPage from '@/pages/Events/book/VenueDetails'
import EventBookingPage from '@/pages/Events/book/EventBooking'
import EventRequestDetailPage from '@/pages/Events/book/EventRequestDetail'
import FnbPage from '@/pages/Fnb'
import Login from '@/pages/Login'
import MedicalPage from '@/pages/Medical'
import AppointmentDetailPage from '@/pages/Medical/AppointmentDetail'
import AttendedBookingsPage from '@/pages/Medical/AttendedBookings'
import BookAppointmentPage from '@/pages/Medical/BookAppointment'
import DiagnosisPage from '@/pages/Medical/Diagnosis'
import ProfilePage from '@/pages/Profile'
import GatePage from '@/pages/Gate'
import TicketsPage from '@/pages/Tickets'
import NotificationsPage from '@/pages/Notifications'
import FeedbackFormPage from '@/pages/Notifications/FeedbackForm'
import BillsPage from '@/pages/Bills'
import AmenitiesPage from '@/pages/Amenities'
import BookAmenityPage from '@/pages/Amenities/BookAmenity'
import MedicalEmergencyPage from '@/pages/MedicalEmergency'
import MedicalEmergencyDetailPage from '@/pages/MedicalEmergency/Detail'

export default function MobileRouter() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<MobileLayout />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="overview" element={<Dashboard />} />
        <Route path="tickets" element={<TicketsPage />} />
        <Route path="fnb" element={<FnbPage />} />
        <Route path="gate" element={<GatePage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="events/book" element={<CreateEventPage />} />
        <Route path="events/book/venue/:venueId" element={<VenueDetailsPage />} />
        <Route path="events/book/confirm" element={<EventBookingPage />} />
        <Route path="events/bookings/:requestId" element={<EventRequestDetailPage />} />
        <Route path="events/:eventId" element={<EventDetailPage />} />
        <Route path="medical" element={<MedicalPage />} />
        <Route path="medical/book" element={<BookAppointmentPage />} />
        <Route path="medical/attended" element={<AttendedBookingsPage />} />
        <Route path="medical/appointments/:shiftEmployeeDateId" element={<AppointmentDetailPage />} />
        <Route path="medical/bookings/:appointmentId/diagnosis" element={<DiagnosisPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="notifications/feedback/:id" element={<FeedbackFormPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="bills" element={<BillsPage />} />
        <Route path="medical-emergency" element={<MedicalEmergencyPage />} />
        <Route path="medical-emergency/:id" element={<MedicalEmergencyDetailPage />} />
        <Route path="amenities" element={<AmenitiesPage />} />
        <Route path="amenities/:amenityId" element={<BookAmenityPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/overview" replace />} />
    </Routes>
  )
}
