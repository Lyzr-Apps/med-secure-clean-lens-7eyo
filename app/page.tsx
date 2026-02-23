'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
// Card components available if needed
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Switch } from '@/components/ui/switch'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  RiShieldCheckLine,
  RiShieldLine,
  RiFileListLine,
  RiTimeLine,
  RiDashboardLine,
  RiUploadCloudLine,
  RiHandHeartLine,
  RiAlarmWarningLine,
  RiHistoryLine,
  RiMenuLine,
  RiLockLine,
  RiEyeLine,
  RiEyeOffLine,
  RiLogoutBoxLine,
  RiSearchLine,
  RiCloseLine,
  RiCheckLine,
  RiFileTextLine,
  RiImageLine,
  RiStethoscopeLine,
  RiCapsuleLine,
  RiArrowLeftLine,
  RiArrowRightLine,
  RiAlertLine,
  RiFingerprintLine,
  RiShieldCrossLine,
  RiAddLine,
  RiFilterLine,
  RiCalendarLine,
  RiHospitalLine,
  RiFileLine,
  RiLoader4Line,
} from 'react-icons/ri'
import { formatDistanceToNow, format, parseISO } from 'date-fns'

// ---------- Types ----------
interface UserAuth {
  email: string
  name: string
  token: string
}

interface MedicalRecord {
  id: string
  title: string
  hospital: string
  date: string
  type: 'report' | 'image' | 'pdf' | 'prescription'
  doctor: string
  notes: string
  department: string
}

interface Permission {
  id: string
  hospital: string
  startDate: string
  endDate: string
  status: 'active' | 'expired' | 'revoked'
}

interface AccessLog {
  id: string
  accessor: string
  organization: string
  time: string
  action: 'viewed' | 'downloaded' | 'modified'
  record: string
}

type PageKey = 'dashboard' | 'timeline' | 'upload' | 'consent' | 'emergency' | 'logs'
type EmergencyState = 'idle' | 'confirming' | 'scanning' | 'active'

// ---------- Mock Data ----------
const MOCK_RECORDS: MedicalRecord[] = [
  { id: '1', title: 'Complete Blood Count', hospital: 'Metro General Hospital', date: '2025-12-15', type: 'report', doctor: 'Dr. Sarah Chen', notes: 'All values within normal range. Hemoglobin 14.2 g/dL, WBC 7,500/uL, Platelets 250,000/uL.', department: 'Pathology' },
  { id: '2', title: 'Chest X-Ray', hospital: 'City Medical Center', date: '2025-11-28', type: 'image', doctor: 'Dr. James Wilson', notes: 'No abnormalities detected. Heart size and mediastinal contours normal.', department: 'Radiology' },
  { id: '3', title: 'Annual Physical Exam', hospital: 'Metro General Hospital', date: '2025-10-20', type: 'report', doctor: 'Dr. Emily Rodriguez', notes: 'Overall health excellent. Blood pressure 118/76, BMI 22.5. All screenings negative.', department: 'Internal Medicine' },
  { id: '4', title: 'Lipid Panel Results', hospital: 'Sunrise Health Clinic', date: '2025-09-05', type: 'report', doctor: 'Dr. Michael Park', notes: 'Total cholesterol 185 mg/dL, LDL 105 mg/dL, HDL 62 mg/dL. Triglycerides 90 mg/dL.', department: 'Cardiology' },
  { id: '5', title: 'MRI Knee Left', hospital: 'City Medical Center', date: '2025-08-12', type: 'image', doctor: 'Dr. James Wilson', notes: 'Mild meniscal degeneration. No acute ligamentous injury. Small joint effusion.', department: 'Radiology' },
  { id: '6', title: 'Prescription - Amoxicillin', hospital: 'Metro General Hospital', date: '2025-07-30', type: 'prescription', doctor: 'Dr. Sarah Chen', notes: 'Amoxicillin 500mg, 3 times daily for 10 days. For upper respiratory infection.', department: 'General Practice' },
  { id: '7', title: 'Echocardiogram Report', hospital: 'CardioVascular Institute', date: '2025-06-18', type: 'report', doctor: 'Dr. Lisa Tran', notes: 'Normal left ventricular systolic function. Ejection fraction 60%. No valvular abnormalities.', department: 'Cardiology' },
  { id: '8', title: 'Dermatology Consultation', hospital: 'Sunrise Health Clinic', date: '2025-05-22', type: 'pdf', doctor: 'Dr. Robert Kim', notes: 'Benign lesion evaluated. No biopsy necessary. Follow-up in 12 months recommended.', department: 'Dermatology' },
  { id: '9', title: 'Dental Panoramic X-Ray', hospital: 'Smile Dental Clinic', date: '2025-04-10', type: 'image', doctor: 'Dr. Anna Kowalski', notes: 'No caries detected. Wisdom teeth fully erupted and properly aligned.', department: 'Dentistry' },
  { id: '10', title: 'Prescription - Metformin', hospital: 'Metro General Hospital', date: '2025-03-15', type: 'prescription', doctor: 'Dr. Emily Rodriguez', notes: 'Metformin 500mg, twice daily with meals. For pre-diabetic management.', department: 'Endocrinology' },
]

const MOCK_PERMISSIONS: Permission[] = [
  { id: '1', hospital: 'Metro General Hospital', startDate: '2025-01-15', endDate: '2026-01-15', status: 'active' },
  { id: '2', hospital: 'City Medical Center', startDate: '2024-06-01', endDate: '2025-06-01', status: 'expired' },
  { id: '3', hospital: 'Sunrise Health Clinic', startDate: '2025-03-01', endDate: '2026-03-01', status: 'active' },
  { id: '4', hospital: 'CardioVascular Institute', startDate: '2025-06-01', endDate: '2026-06-01', status: 'active' },
  { id: '5', hospital: 'Downtown Medical Plaza', startDate: '2024-01-01', endDate: '2024-12-31', status: 'expired' },
  { id: '6', hospital: 'Riverside Community Hospital', startDate: '2025-02-15', endDate: '2025-08-15', status: 'revoked' },
]

const MOCK_LOGS: AccessLog[] = [
  { id: '1', accessor: 'Dr. Sarah Chen', organization: 'Metro General Hospital', time: '2026-02-23T08:30:00Z', action: 'viewed', record: 'Complete Blood Count' },
  { id: '2', accessor: 'Dr. James Wilson', organization: 'City Medical Center', time: '2026-02-23T07:15:00Z', action: 'downloaded', record: 'Chest X-Ray' },
  { id: '3', accessor: 'Nurse Practitioner Davis', organization: 'Metro General Hospital', time: '2026-02-22T16:45:00Z', action: 'viewed', record: 'Annual Physical Exam' },
  { id: '4', accessor: 'Dr. Emily Rodriguez', organization: 'Metro General Hospital', time: '2026-02-22T14:20:00Z', action: 'modified', record: 'Prescription - Metformin' },
  { id: '5', accessor: 'Lab Technician Reeves', organization: 'Sunrise Health Clinic', time: '2026-02-22T11:00:00Z', action: 'viewed', record: 'Lipid Panel Results' },
  { id: '6', accessor: 'Dr. Lisa Tran', organization: 'CardioVascular Institute', time: '2026-02-21T15:30:00Z', action: 'viewed', record: 'Echocardiogram Report' },
  { id: '7', accessor: 'Dr. Michael Park', organization: 'Sunrise Health Clinic', time: '2026-02-21T10:10:00Z', action: 'downloaded', record: 'Lipid Panel Results' },
  { id: '8', accessor: 'Admin Staff Lopez', organization: 'City Medical Center', time: '2026-02-20T09:00:00Z', action: 'viewed', record: 'MRI Knee Left' },
  { id: '9', accessor: 'Dr. Robert Kim', organization: 'Sunrise Health Clinic', time: '2026-02-19T13:25:00Z', action: 'viewed', record: 'Dermatology Consultation' },
  { id: '10', accessor: 'Dr. Sarah Chen', organization: 'Metro General Hospital', time: '2026-02-19T08:45:00Z', action: 'viewed', record: 'Prescription - Amoxicillin' },
  { id: '11', accessor: 'Insurance Review Board', organization: 'HealthFirst Insurance', time: '2026-02-18T16:00:00Z', action: 'viewed', record: 'Annual Physical Exam' },
  { id: '12', accessor: 'Dr. Anna Kowalski', organization: 'Smile Dental Clinic', time: '2026-02-18T11:30:00Z', action: 'downloaded', record: 'Dental Panoramic X-Ray' },
  { id: '13', accessor: 'Pharmacist Williams', organization: 'Metro General Hospital', time: '2026-02-17T14:15:00Z', action: 'viewed', record: 'Prescription - Metformin' },
  { id: '14', accessor: 'Dr. James Wilson', organization: 'City Medical Center', time: '2026-02-16T09:30:00Z', action: 'modified', record: 'MRI Knee Left' },
  { id: '15', accessor: 'Dr. Emily Rodriguez', organization: 'Metro General Hospital', time: '2026-02-15T12:00:00Z', action: 'viewed', record: 'Complete Blood Count' },
  { id: '16', accessor: 'Records Dept. Martinez', organization: 'Metro General Hospital', time: '2026-02-14T10:45:00Z', action: 'downloaded', record: 'Annual Physical Exam' },
  { id: '17', accessor: 'Dr. Lisa Tran', organization: 'CardioVascular Institute', time: '2026-02-13T15:00:00Z', action: 'viewed', record: 'Lipid Panel Results' },
  { id: '18', accessor: 'Dr. Michael Park', organization: 'Sunrise Health Clinic', time: '2026-02-12T08:20:00Z', action: 'viewed', record: 'Complete Blood Count' },
]

// ---------- Navigation config ----------
const NAV_ITEMS: { key: PageKey; label: string; icon: React.ReactNode }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <RiDashboardLine className="w-5 h-5" /> },
  { key: 'timeline', label: 'Timeline', icon: <RiTimeLine className="w-5 h-5" /> },
  { key: 'upload', label: 'Upload', icon: <RiUploadCloudLine className="w-5 h-5" /> },
  { key: 'consent', label: 'Consent', icon: <RiHandHeartLine className="w-5 h-5" /> },
  { key: 'emergency', label: 'Emergency', icon: <RiAlarmWarningLine className="w-5 h-5" /> },
  { key: 'logs', label: 'Access Logs', icon: <RiHistoryLine className="w-5 h-5" /> },
]

const PAGE_TITLES: Record<PageKey, string> = {
  dashboard: 'Patient Dashboard',
  timeline: 'Medical Timeline',
  upload: 'Upload Record',
  consent: 'Consent Manager',
  emergency: 'Emergency Access',
  logs: 'Access Logs',
}

// ---------- Helpers ----------
function getTypeIcon(type: string) {
  switch (type) {
    case 'report': return <RiFileTextLine className="w-4 h-4" />
    case 'image': return <RiImageLine className="w-4 h-4" />
    case 'pdf': return <RiFileLine className="w-4 h-4" />
    case 'prescription': return <RiCapsuleLine className="w-4 h-4" />
    default: return <RiFileListLine className="w-4 h-4" />
  }
}

function getTypeBadgeColor(type: string) {
  switch (type) {
    case 'report': return 'bg-blue-100 text-blue-700 border-blue-200'
    case 'image': return 'bg-purple-100 text-purple-700 border-purple-200'
    case 'pdf': return 'bg-orange-100 text-orange-700 border-orange-200'
    case 'prescription': return 'bg-green-100 text-green-700 border-green-200'
    default: return 'bg-gray-100 text-gray-700 border-gray-200'
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'active': return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100">Active</Badge>
    case 'expired': return <Badge className="bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-100">Expired</Badge>
    case 'revoked': return <Badge className="bg-red-100 text-red-600 border-red-200 hover:bg-red-100">Revoked</Badge>
    default: return <Badge variant="outline">{status}</Badge>
  }
}

function getActionBadge(action: string) {
  switch (action) {
    case 'viewed': return <Badge className="bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-100">Viewed</Badge>
    case 'downloaded': return <Badge className="bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-100">Downloaded</Badge>
    case 'modified': return <Badge className="bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-100">Modified</Badge>
    default: return <Badge variant="outline">{action}</Badge>
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

function safeFormatDistance(dateStr: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true })
  } catch {
    return dateStr
  }
}

function safeFormatDate(dateStr: string, formatStr: string): string {
  try {
    return format(parseISO(dateStr), formatStr)
  } catch {
    return dateStr
  }
}

function isWithin24Hours(dateStr: string): boolean {
  try {
    const d = parseISO(dateStr)
    const now = new Date()
    const diff = now.getTime() - d.getTime()
    return diff < 24 * 60 * 60 * 1000 && diff >= 0
  } catch {
    return false
  }
}

// ---------- Glass Card wrapper ----------
function GlassCard({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-[0.875rem] border border-white/[0.18] bg-white/75 backdrop-blur-[16px] shadow-sm", className)} {...props}>
      {children}
    </div>
  )
}

// ---------- Error Boundary ----------
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">Try again</button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ==========================================================
// LOGIN PAGE
// ==========================================================
function LoginPage({ onLogin }: { onLogin: (user: UserAuth) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim()) { setError('Email is required'); return }
    if (!password.trim()) { setError('Password is required'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (mode === 'register' && !name.trim()) { setError('Full name is required'); return }

    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))

    const user: UserAuth = {
      email: email.trim(),
      name: mode === 'register' ? name.trim() : email.split('@')[0].replace(/[^a-zA-Z ]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
      token: 'mvlt_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15),
    }

    try {
      localStorage.setItem('medvault_user', JSON.stringify(user))
      localStorage.setItem('medvault_login_time', new Date().toISOString())
    } catch { /* localStorage unavailable */ }

    setLoading(false)
    onLogin(user)
  }, [email, password, name, mode, onLogin])

  return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'linear-gradient(135deg, hsl(230 50% 95%) 0%, hsl(260 45% 94%) 40%, hsl(220 50% 95%) 70%, hsl(200 45% 94%) 100%)' }}>
      <div className="w-full max-w-md animate-fade-in">
        <GlassCard className="p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-3">
              <RiShieldCheckLine className="w-7 h-7 text-primary" />
            </div>
            <h1 className="text-2xl font-semibold tracking-[-0.01em] text-foreground">MedVault</h1>
            <p className="text-sm text-muted-foreground mt-1">Secure Patient Records Portal</p>
          </div>

          <Tabs value={mode} onValueChange={(v) => { setMode(v as 'login' | 'register'); setError('') }}>
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">Sign In</TabsTrigger>
              <TabsTrigger value="register">Register</TabsTrigger>
            </TabsList>

            <form onSubmit={handleSubmit} className="space-y-4">
              <TabsContent value="register" className="mt-0">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">Full Name</Label>
                  <Input id="name" placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} className="h-11 rounded-[0.875rem]" />
                </div>
              </TabsContent>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email Address</Label>
                <Input id="email" type="email" placeholder="jane@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-[0.875rem]" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <div className="relative">
                  <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 pr-10 rounded-[0.875rem]" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                    {showPassword ? <RiEyeOffLine className="w-4 h-4" /> : <RiEyeLine className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 rounded-[0.875rem] px-3 py-2">
                  <RiAlertLine className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" className="w-full h-11 rounded-[0.875rem] font-medium" disabled={loading}>
                {loading ? <RiLoader4Line className="w-4 h-4 animate-spin mr-2" /> : null}
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </Button>
            </form>
          </Tabs>

          <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground">
            <RiLockLine className="w-3.5 h-3.5" />
            <span>256-bit Encrypted Connection</span>
          </div>
        </GlassCard>
      </div>
    </div>
  )
}

// ==========================================================
// DASHBOARD PAGE
// ==========================================================
function DashboardPage({ user, navigate }: { user: UserAuth; navigate: (p: PageKey) => void }) {
  const [lastLogin, setLastLogin] = useState<string>('')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('medvault_login_time')
      if (stored) {
        setLastLogin(safeFormatDistance(stored))
      } else {
        setLastLogin('Just now')
      }
    } catch {
      setLastLogin('Just now')
    }
  }, [])

  return (
    <div className="space-y-6 animate-fade-in">
      <GlassCard className="p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-12 w-12">
            <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
              {(user.name ?? '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-xl font-semibold tracking-[-0.01em]">Welcome back, {user.name?.split(' ')[0] ?? 'Patient'}</h2>
            <p className="text-sm text-muted-foreground">Your medical records are securely stored and up to date.</p>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <RiFileListLine className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Total Records</p>
              <p className="text-2xl font-semibold tracking-[-0.01em]">12</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Across 5 hospitals</p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <RiShieldLine className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Active Permissions</p>
              <p className="text-2xl font-semibold tracking-[-0.01em]">3</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Hospitals with access</p>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <RiTimeLine className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">Last Login</p>
              <p className="text-lg font-semibold tracking-[-0.01em]">{lastLogin || 'Just now'}</p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">{user.email}</p>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
            <RiShieldCheckLine className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">256-bit Encrypted</p>
            <p className="text-xs text-muted-foreground">HIPAA Compliant - All records are encrypted at rest and in transit</p>
          </div>
          <Badge className="ml-auto bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-100">Verified</Badge>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Button variant="outline" className="h-12 rounded-[0.875rem] gap-2 justify-start px-4 bg-white/60 backdrop-blur-sm border-white/[0.18] hover:bg-white/80" onClick={() => navigate('upload')}>
          <RiUploadCloudLine className="w-5 h-5 text-primary" />
          <span className="font-medium">Upload Record</span>
        </Button>
        <Button variant="outline" className="h-12 rounded-[0.875rem] gap-2 justify-start px-4 bg-white/60 backdrop-blur-sm border-white/[0.18] hover:bg-white/80" onClick={() => navigate('timeline')}>
          <RiTimeLine className="w-5 h-5 text-primary" />
          <span className="font-medium">View Timeline</span>
        </Button>
        <Button variant="outline" className="h-12 rounded-[0.875rem] gap-2 justify-start px-4 bg-white/60 backdrop-blur-sm border-white/[0.18] hover:bg-white/80" onClick={() => navigate('consent')}>
          <RiHandHeartLine className="w-5 h-5 text-primary" />
          <span className="font-medium">Manage Consent</span>
        </Button>
      </div>
    </div>
  )
}

// ==========================================================
// TIMELINE PAGE
// ==========================================================
function TimelinePage() {
  const [records] = useState<MedicalRecord[]>(MOCK_RECORDS)
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 800)
    return () => clearTimeout(timer)
  }, [])

  const filteredRecords = records.filter(r => {
    const matchesType = typeFilter === 'all' || r.type === typeFilter
    const q = searchQuery.toLowerCase()
    const matchesSearch = !q || r.title.toLowerCase().includes(q) || r.hospital.toLowerCase().includes(q) || r.doctor.toLowerCase().includes(q)
    return matchesType && matchesSearch
  })

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <GlassCard className="p-4">
          <div className="flex gap-3">
            <Skeleton className="h-10 flex-1" />
            <Skeleton className="h-10 w-32" />
          </div>
        </GlassCard>
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex gap-4 pl-6">
            <div className="flex flex-col items-center">
              <Skeleton className="w-3 h-3 rounded-full" />
              <Skeleton className="w-0.5 flex-1 mt-2" />
            </div>
            <GlassCard className="flex-1 p-5">
              <Skeleton className="h-5 w-48 mb-3" />
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-4 w-64" />
            </GlassCard>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <GlassCard className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder="Search records, hospitals, or doctors..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-10 rounded-[0.875rem]" />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-full sm:w-40 rounded-[0.875rem]">
              <RiFilterLine className="w-4 h-4 mr-1" />
              <SelectValue placeholder="Filter type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="report">Reports</SelectItem>
              <SelectItem value="image">Images</SelectItem>
              <SelectItem value="pdf">Documents</SelectItem>
              <SelectItem value="prescription">Prescriptions</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </GlassCard>

      {filteredRecords.length === 0 ? (
        <GlassCard className="p-12 text-center">
          <RiFileListLine className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
          <p className="text-muted-foreground font-medium">No records match your search</p>
          <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters or search terms</p>
        </GlassCard>
      ) : (
        <div className="relative pl-6">
          <div className="absolute left-[17px] top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-4">
            {filteredRecords.map((record, idx) => (
              <div key={record.id} className="relative flex gap-4 animate-fade-in" style={{ animationDelay: `${idx * 60}ms` }}>
                <div className="absolute left-[-17px] top-5 w-3 h-3 rounded-full bg-primary border-2 border-white shadow-sm z-10" />
                <GlassCard className="flex-1 p-5 hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedRecord(record)}>
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                    <div>
                      <h3 className="font-semibold text-foreground tracking-[-0.01em]">{record.title}</h3>
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                        <RiHospitalLine className="w-3.5 h-3.5" />
                        <span>{record.hospital}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={cn("inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border", getTypeBadgeColor(record.type))}>
                        {getTypeIcon(record.type)}
                        {record.type.charAt(0).toUpperCase() + record.type.slice(1)}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1"><RiStethoscopeLine className="w-3.5 h-3.5" />{record.doctor}</span>
                    <span className="flex items-center gap-1"><RiCalendarLine className="w-3.5 h-3.5" />{safeFormatDate(record.date, 'MMM d, yyyy')}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{record.notes}</p>
                </GlassCard>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={selectedRecord !== null} onOpenChange={(open) => { if (!open) setSelectedRecord(null) }}>
        <DialogContent className="sm:max-w-lg rounded-[0.875rem]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedRecord ? getTypeIcon(selectedRecord.type) : null}
              {selectedRecord?.title ?? 'Record Details'}
            </DialogTitle>
            <DialogDescription>{selectedRecord?.hospital ?? ''}</DialogDescription>
          </DialogHeader>
          {selectedRecord && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Doctor</Label>
                  <p className="text-sm font-medium">{selectedRecord.doctor}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Date</Label>
                  <p className="text-sm font-medium">{safeFormatDate(selectedRecord.date, 'MMMM d, yyyy')}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Department</Label>
                  <p className="text-sm font-medium">{selectedRecord.department}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Type</Label>
                  <p className="text-sm font-medium capitalize">{selectedRecord.type}</p>
                </div>
              </div>
              <Separator />
              <div>
                <Label className="text-xs text-muted-foreground">Clinical Notes</Label>
                <p className="text-sm mt-1 leading-relaxed">{selectedRecord.notes}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" className="rounded-[0.875rem]" onClick={() => setSelectedRecord(null)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==========================================================
// UPLOAD PAGE
// ==========================================================
function UploadPage() {
  const [files, setFiles] = useState<{ name: string; size: number; type: string; progress: number; status: 'pending' | 'uploading' | 'complete' | 'error' }[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback((fileList: FileList | null) => {
    if (!fileList) return
    const newFiles = Array.from(fileList).map(f => ({
      name: f.name,
      size: f.size,
      type: f.type || 'application/octet-stream',
      progress: 0,
      status: 'pending' as const,
    }))
    setFiles(prev => [...prev, ...newFiles])
    setStatusMessage(null)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }, [handleFiles])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }, [])

  const simulateUpload = useCallback(async () => {
    setStatusMessage(null)
    for (let i = 0; i < files.length; i++) {
      if (files[i].status === 'complete') continue
      setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'uploading' as const, progress: 0 } : f))

      for (let p = 0; p <= 100; p += 10) {
        await new Promise(r => setTimeout(r, 120))
        setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, progress: p } : f))
      }

      setFiles(prev => prev.map((f, idx) => idx === i ? { ...f, status: 'complete' as const, progress: 100 } : f))
    }
    setStatusMessage({ type: 'success', text: 'All files uploaded successfully and encrypted with 256-bit AES.' })
  }, [files])

  const pendingFiles = files.filter(f => f.status !== 'complete')

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
      <div onDrop={handleDrop} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onClick={() => fileInputRef.current?.click()} className={cn("border-2 border-dashed rounded-[0.875rem] p-12 text-center cursor-pointer transition-all", isDragging ? "border-primary bg-primary/5 scale-[1.01]" : "border-border hover:border-primary/50 hover:bg-primary/5 bg-white/60 backdrop-blur-sm")}>
        <input ref={fileInputRef} type="file" className="hidden" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.dicom" onChange={(e) => handleFiles(e.target.files)} />
        <div className="flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <RiUploadCloudLine className="w-8 h-8 text-primary" />
          </div>
          <div>
            <p className="font-semibold text-foreground">Drop files here or click to browse</p>
            <p className="text-sm text-muted-foreground mt-1">Supports PDF, Images, DICOM, and Documents</p>
            <p className="text-xs text-muted-foreground mt-1">Max 50MB per file</p>
          </div>
        </div>
      </div>

      {files.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Files ({files.length})</h3>
            {pendingFiles.length > 0 && (
              <Button size="sm" className="rounded-[0.875rem]" onClick={simulateUpload}>
                <RiUploadCloudLine className="w-4 h-4 mr-1" />
                Upload All
              </Button>
            )}
          </div>

          {files.map((file, idx) => (
            <GlassCard key={idx} className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  {file.type.includes('image') ? <RiImageLine className="w-5 h-5 text-primary" /> : <RiFileTextLine className="w-5 h-5 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                  {file.status === 'uploading' && (
                    <div className="mt-2">
                      <Progress value={file.progress} className="h-1.5" />
                      <p className="text-xs text-muted-foreground mt-1">{file.progress}%</p>
                    </div>
                  )}
                  {file.status === 'complete' && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-emerald-600">
                      <RiCheckLine className="w-3.5 h-3.5" />
                      <span>Uploaded</span>
                    </div>
                  )}
                </div>
                {file.status !== 'uploading' && (
                  <Button variant="ghost" size="icon" className="shrink-0 h-8 w-8" onClick={(e) => { e.stopPropagation(); removeFile(idx) }}>
                    <RiCloseLine className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {statusMessage && (
        <div className={cn("flex items-center gap-2 text-sm rounded-[0.875rem] px-4 py-3", statusMessage.type === 'success' ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-destructive/10 text-destructive border border-destructive/20")}>
          {statusMessage.type === 'success' ? <RiCheckLine className="w-4 h-4 shrink-0" /> : <RiAlertLine className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {files.length === 0 && (
        <GlassCard className="p-6 text-center">
          <p className="text-muted-foreground text-sm">No files selected yet. Drag and drop your medical records above or click to browse your device.</p>
        </GlassCard>
      )}
    </div>
  )
}

// ==========================================================
// CONSENT MANAGER PAGE
// ==========================================================
function ConsentPage() {
  const [permissions, setPermissions] = useState<Permission[]>(MOCK_PERMISSIONS)
  const [searchQuery, setSearchQuery] = useState('')
  const [revokeTarget, setRevokeTarget] = useState<Permission | null>(null)
  const [grantOpen, setGrantOpen] = useState(false)
  const [grantForm, setGrantForm] = useState({ hospital: '', startDate: '', endDate: '' })
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const filtered = permissions.filter(p => {
    const q = searchQuery.toLowerCase()
    return !q || p.hospital.toLowerCase().includes(q)
  })

  const handleRevoke = useCallback(() => {
    if (!revokeTarget) return
    setPermissions(prev => prev.map(p => p.id === revokeTarget.id ? { ...p, status: 'revoked' as const } : p))
    setStatusMessage({ type: 'success', text: `Access revoked for ${revokeTarget.hospital}` })
    setRevokeTarget(null)
  }, [revokeTarget])

  const handleGrant = useCallback(() => {
    if (!grantForm.hospital.trim() || !grantForm.startDate || !grantForm.endDate) return
    const newPerm: Permission = {
      id: String(Date.now()),
      hospital: grantForm.hospital,
      startDate: grantForm.startDate,
      endDate: grantForm.endDate,
      status: 'active',
    }
    setPermissions(prev => [newPerm, ...prev])
    setGrantForm({ hospital: '', startDate: '', endDate: '' })
    setGrantOpen(false)
    setStatusMessage({ type: 'success', text: `Access granted to ${newPerm.hospital}` })
  }, [grantForm])

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search hospitals..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-10 rounded-[0.875rem]" />
        </div>
        <Button className="rounded-[0.875rem] gap-2" onClick={() => setGrantOpen(true)}>
          <RiAddLine className="w-4 h-4" />
          Grant New Access
        </Button>
      </div>

      {statusMessage && (
        <div className={cn("flex items-center gap-2 text-sm rounded-[0.875rem] px-4 py-3", statusMessage.type === 'success' ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-destructive/10 text-destructive border border-destructive/20")}>
          {statusMessage.type === 'success' ? <RiCheckLine className="w-4 h-4 shrink-0" /> : <RiAlertLine className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
          <button onClick={() => setStatusMessage(null)} className="ml-auto"><RiCloseLine className="w-4 h-4" /></button>
        </div>
      )}

      <GlassCard className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <RiShieldLine className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">No active permissions</p>
            <p className="text-sm text-muted-foreground mt-1">Grant access to a hospital to get started</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Hospital</TableHead>
                <TableHead className="hidden sm:table-cell">Access Start</TableHead>
                <TableHead className="hidden sm:table-cell">Access End</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(p => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <RiHospitalLine className="w-4 h-4 text-muted-foreground shrink-0" />
                      {p.hospital}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{safeFormatDate(p.startDate, 'MMM d, yyyy')}</TableCell>
                  <TableCell className="hidden sm:table-cell text-sm text-muted-foreground">{safeFormatDate(p.endDate, 'MMM d, yyyy')}</TableCell>
                  <TableCell>{getStatusBadge(p.status)}</TableCell>
                  <TableCell className="text-right">
                    {p.status === 'active' && (
                      <Button variant="destructive" size="sm" className="rounded-[0.875rem] h-8 text-xs" onClick={() => setRevokeTarget(p)}>
                        Revoke
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </GlassCard>

      {/* Revoke Confirm */}
      <Dialog open={revokeTarget !== null} onOpenChange={(open) => { if (!open) setRevokeTarget(null) }}>
        <DialogContent className="sm:max-w-md rounded-[0.875rem]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RiShieldCrossLine className="w-5 h-5 text-destructive" />
              Revoke Access
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to revoke access for <span className="font-semibold text-foreground">{revokeTarget?.hospital ?? ''}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-[0.875rem]" onClick={() => setRevokeTarget(null)}>Cancel</Button>
            <Button variant="destructive" className="rounded-[0.875rem]" onClick={handleRevoke}>Revoke Access</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Grant New Access */}
      <Dialog open={grantOpen} onOpenChange={setGrantOpen}>
        <DialogContent className="sm:max-w-md rounded-[0.875rem]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <RiAddLine className="w-5 h-5 text-primary" />
              Grant New Access
            </DialogTitle>
            <DialogDescription>Allow a hospital to access your medical records for a specified period.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Hospital Name</Label>
              <Input placeholder="Enter hospital name" value={grantForm.hospital} onChange={(e) => setGrantForm(prev => ({ ...prev, hospital: e.target.value }))} className="rounded-[0.875rem]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input type="date" value={grantForm.startDate} onChange={(e) => setGrantForm(prev => ({ ...prev, startDate: e.target.value }))} className="rounded-[0.875rem]" />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input type="date" value={grantForm.endDate} onChange={(e) => setGrantForm(prev => ({ ...prev, endDate: e.target.value }))} className="rounded-[0.875rem]" />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-[0.875rem]" onClick={() => setGrantOpen(false)}>Cancel</Button>
            <Button className="rounded-[0.875rem]" onClick={handleGrant} disabled={!grantForm.hospital.trim() || !grantForm.startDate || !grantForm.endDate}>Grant Access</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==========================================================
// EMERGENCY ACCESS PAGE
// ==========================================================
function EmergencyPage() {
  const [emergencyState, setEmergencyState] = useState<EmergencyState>('idle')
  const [countdown, setCountdown] = useState(1800) // 30 min in seconds
  const [confirmOpen, setConfirmOpen] = useState(false)
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const handleActivate = useCallback(() => {
    setConfirmOpen(false)
    setEmergencyState('scanning')

    setTimeout(() => {
      setEmergencyState('active')
      setCountdown(1800)

      countdownRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            if (countdownRef.current) clearInterval(countdownRef.current)
            setEmergencyState('idle')
            return 1800
          }
          return prev - 1
        })
      }, 1000)
    }, 3000) // 3 seconds for scanning
  }, [])

  const handleDeactivate = useCallback(() => {
    if (countdownRef.current) clearInterval(countdownRef.current)
    setEmergencyState('idle')
    setCountdown(1800)
  }, [])

  useEffect(() => {
    return () => {
      if (countdownRef.current) clearInterval(countdownRef.current)
    }
  }, [])

  const minutes = Math.floor(countdown / 60)
  const seconds = countdown % 60

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-180px)] animate-fade-in">
      <div className="w-full max-w-md">
        {emergencyState === 'idle' && (
          <GlassCard className="p-8 text-center">
            <div className="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center mx-auto mb-4">
              <RiAlarmWarningLine className="w-8 h-8 text-red-500" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Emergency Access</h2>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Activating emergency access will temporarily grant all registered healthcare providers full access to your medical records for 30 minutes. This should only be used in life-threatening situations.
            </p>

            <div className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 rounded-[0.875rem] px-4 py-3 mb-6 border border-amber-200">
              <RiAlertLine className="w-4 h-4 shrink-0" />
              <span>This action is logged and cannot be reversed once activated.</span>
            </div>

            <button onClick={() => setConfirmOpen(true)} className="w-32 h-32 rounded-full bg-red-500 hover:bg-red-600 text-white font-semibold text-lg mx-auto flex items-center justify-center transition-all animate-pulse-emergency shadow-lg shadow-red-500/25">
              SOS
            </button>
            <p className="text-xs text-muted-foreground mt-4">Press to activate emergency access</p>
          </GlassCard>
        )}

        {emergencyState === 'scanning' && (
          <GlassCard className="p-8 text-center">
            <div className="relative w-32 h-32 mx-auto mb-6">
              <div className="w-32 h-32 rounded-full border-4 border-primary/20 flex items-center justify-center overflow-hidden relative">
                <RiFingerprintLine className="w-16 h-16 text-primary/30" />
                <div className="absolute left-0 right-0 h-0.5 bg-primary animate-scan-line" />
              </div>
            </div>
            <h2 className="text-lg font-semibold mb-2">Verifying Identity</h2>
            <p className="text-sm text-muted-foreground">Authenticating biometric scan...</p>
            <div className="mt-4 flex items-center justify-center gap-2">
              <RiLoader4Line className="w-4 h-4 animate-spin text-primary" />
              <span className="text-sm text-primary font-medium">Processing</span>
            </div>
          </GlassCard>
        )}

        {emergencyState === 'active' && (
          <GlassCard className="p-8 text-center">
            <div className="relative w-36 h-36 mx-auto mb-6">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--border))" strokeWidth="6" />
                <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(0 84% 60%)" strokeWidth="6" strokeLinecap="round" strokeDasharray="283" strokeDashoffset={283 * (1 - (countdown / 1800))} className="transition-all duration-1000" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold tabular-nums">{String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}</span>
                <span className="text-xs text-muted-foreground">remaining</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm font-semibold text-red-600">Emergency Access Active</span>
            </div>

            <p className="text-sm text-muted-foreground mb-6">
              All registered providers can access your records. Access will automatically expire when the timer reaches zero.
            </p>

            <Button variant="destructive" className="rounded-[0.875rem]" onClick={handleDeactivate}>
              Deactivate Emergency Access
            </Button>
          </GlassCard>
        )}
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="sm:max-w-md rounded-[0.875rem]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <RiAlarmWarningLine className="w-5 h-5" />
              Confirm Emergency Access
            </DialogTitle>
            <DialogDescription>
              You are about to activate emergency access. All registered healthcare providers will have full access to your medical records for 30 minutes. This action will be permanently logged.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" className="rounded-[0.875rem]" onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button variant="destructive" className="rounded-[0.875rem]" onClick={handleActivate}>Activate Emergency Access</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==========================================================
// ACCESS LOGS PAGE
// ==========================================================
function LogsPage() {
  const [logs] = useState<AccessLog[]>(MOCK_LOGS)
  const [actionFilter, setActionFilter] = useState<string>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const perPage = 10

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 600)
    return () => clearTimeout(timer)
  }, [])

  const filtered = logs.filter(l => {
    const matchesAction = actionFilter === 'all' || l.action === actionFilter
    const q = searchQuery.toLowerCase()
    const matchesSearch = !q || l.accessor.toLowerCase().includes(q) || l.organization.toLowerCase().includes(q) || l.record.toLowerCase().includes(q)
    return matchesAction && matchesSearch
  })

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage))
  const safePage = Math.min(currentPage, totalPages)
  const paginated = filtered.slice((safePage - 1) * perPage, safePage * perPage)

  if (loading) {
    return (
      <div className="space-y-4 animate-fade-in">
        <GlassCard className="p-4"><Skeleton className="h-10 w-full" /></GlassCard>
        <GlassCard className="p-0">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex items-center gap-4 px-4 py-3 border-b border-border last:border-b-0">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </GlassCard>
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search logs..." value={searchQuery} onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1) }} className="pl-9 h-10 rounded-[0.875rem]" />
        </div>
        <Select value={actionFilter} onValueChange={(v) => { setActionFilter(v); setCurrentPage(1) }}>
          <SelectTrigger className="w-full sm:w-40 rounded-[0.875rem]">
            <RiFilterLine className="w-4 h-4 mr-1" />
            <SelectValue placeholder="Filter action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="viewed">Viewed</SelectItem>
            <SelectItem value="downloaded">Downloaded</SelectItem>
            <SelectItem value="modified">Modified</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <GlassCard className="overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <RiHistoryLine className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">No access logs found</p>
            <p className="text-sm text-muted-foreground mt-1">Adjust your search or filters</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Accessor</TableHead>
                <TableHead className="hidden md:table-cell">Organization</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Action</TableHead>
                <TableHead className="hidden lg:table-cell">Record</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.map(log => {
                const recent = isWithin24Hours(log.time)
                return (
                  <TableRow key={log.id} className={recent ? "bg-primary/[0.03]" : ""}>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{log.accessor}</p>
                        <p className="text-xs text-muted-foreground md:hidden">{log.organization}</p>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell text-sm text-muted-foreground">{log.organization}</TableCell>
                    <TableCell>
                      <div>
                        <p className="text-sm">{safeFormatDistance(log.time)}</p>
                        <p className="text-xs text-muted-foreground">{safeFormatDate(log.time, 'MMM d, HH:mm')}</p>
                      </div>
                    </TableCell>
                    <TableCell>{getActionBadge(log.action)}</TableCell>
                    <TableCell className="hidden lg:table-cell text-sm text-muted-foreground">{log.record}</TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </GlassCard>

      {filtered.length > perPage && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">Showing {((safePage - 1) * perPage) + 1}-{Math.min(safePage * perPage, filtered.length)} of {filtered.length}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-[0.875rem]" disabled={safePage <= 1} onClick={() => setCurrentPage(p => p - 1)}>
              <RiArrowLeftLine className="w-4 h-4" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <Button key={p} variant={p === safePage ? "default" : "outline"} size="icon" className="h-8 w-8 rounded-[0.875rem]" onClick={() => setCurrentPage(p)}>
                {p}
              </Button>
            ))}
            <Button variant="outline" size="icon" className="h-8 w-8 rounded-[0.875rem]" disabled={safePage >= totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              <RiArrowRightLine className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

// ==========================================================
// SAMPLE DATA TOGGLE BAR
// ==========================================================
function SampleDataToggle({ enabled, onToggle }: { enabled: boolean; onToggle: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-2">
      <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">Sample Data</Label>
      <Switch id="sample-toggle" checked={enabled} onCheckedChange={onToggle} />
    </div>
  )
}

// ==========================================================
// MAIN PAGE COMPONENT
// ==========================================================
export default function Page() {
  const [user, setUser] = useState<UserAuth | null>(null)
  const [currentPage, setCurrentPage] = useState<PageKey>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [sampleData, setSampleData] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)

  // Check localStorage for existing session
  useEffect(() => {
    try {
      const stored = localStorage.getItem('medvault_user')
      if (stored) {
        const parsed = JSON.parse(stored) as UserAuth
        if (parsed?.email && parsed?.token) {
          setUser(parsed)
        }
      }
    } catch { /* ignore */ }
    setAuthChecked(true)
  }, [])

  const handleLogin = useCallback((u: UserAuth) => {
    setUser(u)
    setCurrentPage('dashboard')
  }, [])

  const handleLogout = useCallback(() => {
    try {
      localStorage.removeItem('medvault_user')
      localStorage.removeItem('medvault_login_time')
    } catch { /* ignore */ }
    setUser(null)
    setCurrentPage('dashboard')
  }, [])

  const navigate = useCallback((page: PageKey) => {
    setCurrentPage(page)
    setSidebarOpen(false)
  }, [])

  // Wait for auth check
  if (!authChecked) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, hsl(230 50% 95%) 0%, hsl(260 45% 94%) 40%, hsl(220 50% 95%) 70%, hsl(200 45% 94%) 100%)' }}>
          <RiLoader4Line className="w-8 h-8 animate-spin text-primary" />
        </div>
      </ErrorBoundary>
    )
  }

  // Not logged in: show login page
  if (!user) {
    return (
      <ErrorBoundary>
        <LoginPage onLogin={handleLogin} />
      </ErrorBoundary>
    )
  }

  // Render current page content
  function renderPage() {
    switch (currentPage) {
      case 'dashboard': return <DashboardPage user={user!} navigate={navigate} />
      case 'timeline': return <TimelinePage />
      case 'upload': return <UploadPage />
      case 'consent': return <ConsentPage />
      case 'emergency': return <EmergencyPage />
      case 'logs': return <LogsPage />
      default: return <DashboardPage user={user!} navigate={navigate} />
    }
  }

  const initials = (user.name ?? '').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, hsl(230 50% 95%) 0%, hsl(260 45% 94%) 40%, hsl(220 50% 95%) 70%, hsl(200 45% 94%) 100%)' }}>
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 border-r border-white/[0.18] bg-white/60 backdrop-blur-[16px] shrink-0">
          <div className="p-5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
              <RiShieldCheckLine className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-[-0.01em]">MedVault</span>
          </div>

          <Separator className="opacity-50" />

          <nav className="flex-1 p-3 space-y-1">
            {NAV_ITEMS.map(item => (
              <button key={item.key} onClick={() => navigate(item.key)} className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.875rem] text-sm font-medium transition-colors text-left", currentPage === item.key ? "bg-primary text-white shadow-sm shadow-primary/25" : "text-muted-foreground hover:bg-white/80 hover:text-foreground")}>
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>

          <Separator className="opacity-50" />

          <div className="p-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{user.name}</p>
                <p className="text-xs text-muted-foreground truncate">{user.email}</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={handleLogout}>
                <RiLogoutBoxLine className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </aside>

        {/* Mobile Sidebar Sheet */}
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="w-72 p-0 bg-white/90 backdrop-blur-[16px]">
            <SheetHeader className="p-5 pb-0">
              <SheetTitle className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center">
                  <RiShieldCheckLine className="w-5 h-5 text-white" />
                </div>
                <span>MedVault</span>
              </SheetTitle>
              <SheetDescription className="text-left">Secure Patient Records</SheetDescription>
            </SheetHeader>

            <nav className="p-3 space-y-1 mt-2">
              {NAV_ITEMS.map(item => (
                <button key={item.key} onClick={() => navigate(item.key)} className={cn("w-full flex items-center gap-3 px-3 py-2.5 rounded-[0.875rem] text-sm font-medium transition-colors text-left", currentPage === item.key ? "bg-primary text-white shadow-sm" : "text-muted-foreground hover:bg-white/80 hover:text-foreground")}>
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>

            <Separator className="opacity-50 mt-auto" />
            <div className="p-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{initials}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{user.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-3 rounded-[0.875rem] gap-2" onClick={handleLogout}>
                <RiLogoutBoxLine className="w-4 h-4" />
                Sign Out
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        {/* Main Content */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Header */}
          <header className="h-16 border-b border-white/[0.18] bg-white/50 backdrop-blur-[16px] flex items-center px-4 lg:px-6 gap-4 shrink-0">
            <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9" onClick={() => setSidebarOpen(true)}>
              <RiMenuLine className="w-5 h-5" />
            </Button>

            <h1 className="text-lg font-semibold tracking-[-0.01em]">{PAGE_TITLES[currentPage]}</h1>

            <div className="ml-auto flex items-center gap-3">
              <SampleDataToggle enabled={sampleData} onToggle={setSampleData} />

              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-emerald-700">Secure</span>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full h-9 w-9">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">{initials}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 rounded-[0.875rem]">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="gap-2 cursor-pointer" onClick={handleLogout}>
                    <RiLogoutBoxLine className="w-4 h-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Page Content */}
          <ScrollArea className="flex-1">
            <main className="p-4 lg:p-6 max-w-5xl mx-auto w-full">
              {renderPage()}
            </main>
          </ScrollArea>
        </div>
      </div>
    </ErrorBoundary>
  )
}
