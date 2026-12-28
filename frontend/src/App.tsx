import { BrowserRouter, Navigate, Route, Routes } from 'react-router'

import { AdminLayout } from '@/components/layout/admin-layout'
import { LoginPage } from '@/features/auth/login-page'
import { RequireRole, SessionProvider } from '@/features/auth/session'
import { DeactivatePage } from '@/features/org/deactivate-page'
import { EmployeeDetailPage } from '@/features/org/employee-detail-page'
import { OrgPage } from '@/features/org/org-page'
import { RegisterPage } from '@/features/org/register-page'
import { TransferPage } from '@/features/org/transfer-page'

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />                                 {/*로그인*/}
          <Route element={<RequireRole role="ADMIN_SUPER" />}>                            {/*최고관리자 권한*/}
            <Route path="/admin" element={<AdminLayout />}>                               {/*최고관리자 레이아웃*/}
              <Route index element={<Navigate to="org" replace />} />                     {/*인덱스*/}
              <Route path="org" element={<OrgPage />} />                                  {/**/}
              {/* <Route path="org/register" element={<RegisterPage />} />                   
              <Route path="org/transfer" element={<TransferPage />} />                 
              <Route path="org/employees/:id" element={<EmployeeDetailPage />} />        
              <Route path="org/employees/:id/deactivate" element={<DeactivatePage />} />   */}
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  )
}
