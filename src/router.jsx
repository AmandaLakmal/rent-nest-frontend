import { createBrowserRouter } from 'react-router'
import RequireRole from './components/navigation/RequireRole'
import PortalLayout from './layouts/PortalLayout'
import PublicLayout from './layouts/PublicLayout'
import { STAFF } from './utils/roles'

// Each page is loaded only when it is opened.
const page = (load) => async () => ({ Component: (await load()).default })
const bill = page(() => import('./pages/bills/BillPage'))
const repair = page(() => import('./pages/repairs/RepairPage'))
const reportRepair = page(() => import('./pages/repairs/ReportRepairPage'))
const propertyForm = page(() => import('./pages/landlord/PropertyFormPage'))
const leaseForm = page(() => import('./pages/landlord/LeaseFormPage'))
const unitForm = page(() => import('./pages/landlord/UnitFormPage'))

const portal = (roles, children) => ({
  element: <RequireRole roles={roles} />,
  children: [{ element: <PortalLayout />, children }],
})

export const router = createBrowserRouter([
  {
    HydrateFallback: () => null,
    children: [
      {
        element: <PublicLayout />,
        children: [
          { path: '/', lazy: page(() => import('./pages/public/ListingsPage')) },
          { path: '/listings/:id', lazy: page(() => import('./pages/public/ListingPage')) },
          { path: '/login', lazy: page(() => import('./pages/account/LoginPage')) },
          { path: '/signup', lazy: page(() => import('./pages/account/SignUpPage')) },
          { path: '/accept-invite', lazy: page(() => import('./pages/account/AcceptInvitePage')) },
          { path: '/forgot-password', lazy: page(() => import('./pages/account/ForgotPasswordPage')) },
          { path: '/reset-password', lazy: page(() => import('./pages/account/ResetPasswordPage')) },
          { path: '/privacy', lazy: page(() => import('./pages/public/PrivacyPage')) },
          { path: '/terms', lazy: page(() => import('./pages/public/TermsPage')) },
          { path: '*', lazy: page(() => import('./pages/public/NotFoundPage')) },
        ],
      },
      portal(STAFF, [
        { path: '/landlord', lazy: page(() => import('./pages/portal/StaffHomePage')) },
        { path: '/landlord/properties', lazy: page(() => import('./pages/landlord/PropertiesPage')) },
        { path: '/landlord/properties/new', lazy: propertyForm },
        { path: '/landlord/properties/:id', lazy: page(() => import('./pages/landlord/PropertyPage')) },
        { path: '/landlord/properties/:id/edit', lazy: propertyForm },
        { path: '/landlord/properties/:propertyId/units/new', lazy: unitForm },
        { path: '/landlord/properties/units/:unitId', lazy: unitForm },
        { path: '/landlord/leases', lazy: page(() => import('./pages/landlord/LeasesPage')) },
        { path: '/landlord/leases/new', lazy: leaseForm },
        { path: '/landlord/leases/:id', lazy: page(() => import('./pages/landlord/LeasePage')) },
        { path: '/landlord/leases/:id/edit', lazy: leaseForm },
        { path: '/landlord/leases/:id/records/:type', lazy: page(() => import('./pages/landlord/RecordPage')) },
        { path: '/landlord/payments', lazy: page(() => import('./pages/landlord/PaymentsPage')) },
        { path: '/landlord/payments/:id', lazy: page(() => import('./pages/landlord/PaymentPage')) },
        { path: '/landlord/bills/:id', lazy: bill },
        { path: '/landlord/repairs', lazy: page(() => import('./pages/landlord/RepairsPage')) },
        { path: '/landlord/repairs/new', lazy: reportRepair },
        { path: '/landlord/repairs/:id', lazy: repair },
        { path: '/landlord/utilities', lazy: page(() => import('./pages/landlord/SharedBillsPage')) },
        { path: '/landlord/utilities/new', lazy: page(() => import('./pages/landlord/ShareBillPage')) },
        { path: '/landlord/reports', lazy: page(() => import('./pages/landlord/ReportsPage')) },
        { path: '/landlord/enquiries', lazy: page(() => import('./pages/landlord/EnquiriesPage')) },
      ]),
      portal(['COMPANY_ADMIN', 'LANDLORD'], [{ path: '/landlord/audit', lazy: page(() => import('./pages/landlord/AuditPage')) }]),
      portal(['COMPANY_ADMIN'], [{ path: '/landlord/users', lazy: page(() => import('./pages/landlord/UsersPage')) }]),
      portal(['SYSTEM_OWNER'], [{ path: '/owner', lazy: page(() => import('./pages/owner/CompaniesPage')) }]),
      portal(['TENANT'], [
        { path: '/tenant', lazy: page(() => import('./pages/tenant/TenantHomePage')) },
        { path: '/tenant/bills/:id', lazy: bill },
        { path: '/tenant/repairs/new', lazy: reportRepair },
        { path: '/tenant/repairs/:id', lazy: repair },
      ]),
      portal(['WORKER'], [
        { path: '/worker', lazy: page(() => import('./pages/worker/WorkerHomePage')) },
        { path: '/worker/jobs/:id', lazy: repair },
      ]),
    ],
  },
])
