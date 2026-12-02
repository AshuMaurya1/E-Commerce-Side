import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import { SuperAdminDashboardPage } from '../superadmin/SuperAdminDashboardPage';
import { superAdminService } from '../../services/superAdminService';

const mockUseAuth = vi.fn();

vi.mock('../../context/AuthContext', () => ({
  useAuth: () => mockUseAuth(),
}));

vi.mock('../../context/ToastContext', () => ({
  useToast: () => ({ success: vi.fn(), error: vi.fn() }),
}));

vi.mock('../../services/superAdminService', () => ({
  superAdminService: {
    getAdmins: vi.fn(),
    createAdmin: vi.fn(),
    updateAdminStatus: vi.fn(),
    resetAdminPassword: vi.fn(),
  },
}));

describe('SuperAdmin RBAC & Dashboard', () => {
  it('blocks ADMIN from /superadmin route', () => {
    mockUseAuth.mockReturnValue({
      authReady: true,
      isAuthenticated: true,
      isAdmin: true,
      isSuperAdmin: false,
    });

    render(
      <MemoryRouter initialEntries={['/superadmin']}>
        <Routes>
          <Route
            path="/superadmin"
            element={
              <ProtectedRoute requireSuperAdmin>
                <div>SuperAdmin Console</div>
              </ProtectedRoute>
            }
          />
          <Route path="/admin" element={<div>Admin Console</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByText('Admin Console')).toBeInTheDocument();
  });

  it('allows SUPERADMIN and renders admin list', async () => {
    mockUseAuth.mockReturnValue({
      authReady: true,
      isAuthenticated: true,
      isAdmin: true,
      isSuperAdmin: true,
    });
    superAdminService.getAdmins.mockResolvedValue({
      items: [
        {
          id: 10,
          fullName: 'Ops Admin',
          email: 'ops@shopsphere.local',
          status: 'ACTIVE',
          createdAt: '2026-12-01T10:00:00Z',
        },
      ],
      page: 0,
      totalPages: 1,
    });

    render(
      <MemoryRouter>
        <SuperAdminDashboardPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Ops Admin')).toBeInTheDocument();
    });
    expect(screen.getByText('Create Admin')).toBeInTheDocument();
    expect(screen.getByText('Suspend')).toBeInTheDocument();
  });
});
