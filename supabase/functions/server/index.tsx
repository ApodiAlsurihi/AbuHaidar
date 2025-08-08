import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { Hono } from 'npm:hono'
import { cors } from 'npm:hono/cors'
import { logger } from 'npm:hono/logger'
import * as kv from './kv_store.tsx'

const app = new Hono()

// CORS configuration
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
}))

// Logging
app.use('*', logger(console.log))

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Hash password function
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(password + 'car_dealership_salt')
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}

// إنشاء مجلد الصور في Supabase Storage وإنشاء المدير الافتراضي
app.get('/make-server-1c846586/init', async (c) => {
  try {
    const bucketName = 'make-1c846586-car-images'
    
    // Check if bucket exists
    const { data: buckets } = await supabase.storage.listBuckets()
    const bucketExists = buckets?.some(bucket => bucket.name === bucketName)
    
    if (!bucketExists) {
      const { error } = await supabase.storage.createBucket(bucketName, {
        public: false,
        fileSizeLimit: 10485760, // 10MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
      })
      
      if (error) {
        console.log('Error creating bucket:', error)
        return c.json({ error: 'Failed to create storage bucket', details: error }, 500)
      }
    }

    // إنشاء المدير الافتراضي إذا لم يكن موجوداً
    const defaultAdminEmail = 'abdullah@alwahdi.net'
    const defaultAdminPassword = 'Aa773032@'
    
    const existingAdmin = await kv.get(`admin:${defaultAdminEmail}`)
    if (!existingAdmin) {
      const hashedPassword = await hashPassword(defaultAdminPassword)
      const adminData = {
        id: `admin_${Date.now()}`,
        email: defaultAdminEmail,
        password: hashedPassword,
        name: 'عبدالله الوهدي',
        role: 'super_admin',
        createdAt: new Date().toISOString(),
        isDefault: true,
        permissions: ['all']
      }
      
      await kv.set(`admin:${defaultAdminEmail}`, adminData)
      await kv.set(`user:${adminData.id}`, adminData)
      
      console.log('Default admin created successfully')
    }
    
    return c.json({ 
      message: 'Storage initialized successfully',
      defaultAdminCreated: !existingAdmin 
    })
  } catch (error) {
    console.log('Error in init:', error)
    return c.json({ error: 'Failed to initialize storage', details: error }, 500)
  }
})

// تسجيل مستخدم عادي جديد
app.post('/make-server-1c846586/auth/register', async (c) => {
  try {
    const { email, password, name, phone } = await c.req.json()
    
    // التحقق من صحة البيانات
    if (!email || !password || !name) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    // التحقق من قوة كلمة المرور
    if (password.length < 8) {
      return c.json({ error: 'Password must be at least 8 characters long' }, 400)
    }

    // التحقق من وجود المستخدم
    const existingUser = await kv.get(`user_email:${email}`)
    if (existingUser) {
      return c.json({ error: 'User already exists' }, 409)
    }

    // إنشاء المستخدم
    const hashedPassword = await hashPassword(password)
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const userData = {
      id: userId,
      email,
      password: hashedPassword,
      name,
      phone: phone || '',
      role: 'user',
      verified: false,
      createdAt: new Date().toISOString(),
      lastLogin: null,
      preferences: {
        notifications: true,
        language: 'ar'
      }
    }
    
    await kv.set(`user:${userId}`, userData)
    await kv.set(`user_email:${email}`, userData)
    
    // إنشاء جلسة
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const sessionData = {
      id: sessionId,
      userId,
      email,
      role: 'user',
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
    }
    
    await kv.set(`session:${sessionId}`, sessionData)
    
    return c.json({ 
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role
      },
      session: {
        id: sessionId,
        access_token: sessionId,
        expires_at: sessionData.expiresAt
      }
    })
  } catch (error) {
    console.log('Registration error:', error)
    return c.json({ error: 'Registration failed', details: error }, 500)
  }
})

// تسجيل دخول المستخدمين
app.post('/make-server-1c846586/auth/login', async (c) => {
  try {
    const { email, password } = await c.req.json()
    
    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400)
    }

    // البحث عن المستخدم
    let userData = await kv.get(`user_email:${email}`)
    
    // البحث في المدراء إذا لم يوجد في المستخدمين العاديين
    if (!userData) {
      userData = await kv.get(`admin:${email}`)
    }
    
    if (!userData) {
      return c.json({ error: 'User not found' }, 404)
    }

    // التحقق من كلمة المرور
    const hashedPassword = await hashPassword(password)
    if (hashedPassword !== userData.password) {
      return c.json({ error: 'Invalid password' }, 401)
    }

    // تحديث آخر تسجيل دخول
    userData.lastLogin = new Date().toISOString()
    if (userData.role === 'user') {
      await kv.set(`user:${userData.id}`, userData)
      await kv.set(`user_email:${email}`, userData)
    } else {
      await kv.set(`admin:${email}`, userData)
      await kv.set(`user:${userData.id}`, userData)
    }
    
    // إنشاء جلسة جديدة
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    const sessionData = {
      id: sessionId,
      userId: userData.id,
      email: userData.email,
      role: userData.role,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days
    }
    
    await kv.set(`session:${sessionId}`, sessionData)
    
    return c.json({ 
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role
      },
      session: {
        id: sessionId,
        access_token: sessionId,
        expires_at: sessionData.expiresAt
      }
    })
  } catch (error) {
    console.log('Login error:', error)
    return c.json({ error: 'Login failed', details: error }, 500)
  }
})

// التحقق من صحة الجلسة
app.get('/make-server-1c846586/auth/session', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    // التحقق من انتهاء صلاحية الجلسة
    if (new Date(sessionData.expiresAt) < new Date()) {
      await kv.del(`session:${accessToken}`)
      return c.json({ error: 'Session expired' }, 401)
    }

    // جلب بيانات المستخدم
    const userData = await kv.get(`user:${sessionData.userId}`)
    
    if (!userData) {
      return c.json({ error: 'User not found' }, 404)
    }
    
    return c.json({ 
      user: {
        id: userData.id,
        email: userData.email,
        name: userData.name,
        role: userData.role
      },
      session: sessionData
    })
  } catch (error) {
    console.log('Session verification error:', error)
    return c.json({ error: 'Session verification failed' }, 500)
  }
})

// تسجيل الخروج
app.post('/make-server-1c846586/auth/logout', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (accessToken) {
      await kv.del(`session:${accessToken}`)
    }
    
    return c.json({ message: 'Logged out successfully' })
  } catch (error) {
    console.log('Logout error:', error)
    return c.json({ error: 'Logout failed' }, 500)
  }
})

// إنشاء مدير جديد (للمدراء فقط)
app.post('/make-server-1c846586/auth/create-admin', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    const currentUser = await kv.get(`user:${sessionData.userId}`)
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'super_admin')) {
      return c.json({ error: 'Insufficient permissions' }, 403)
    }

    const { email, password, name } = await c.req.json()
    
    if (!email || !password || !name) {
      return c.json({ error: 'Missing required fields' }, 400)
    }

    // التحقق من عدم وجود المدير
    const existingAdmin = await kv.get(`admin:${email}`)
    if (existingAdmin) {
      return c.json({ error: 'Admin already exists' }, 409)
    }

    const hashedPassword = await hashPassword(password)
    const adminId = `admin_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const adminData = {
      id: adminId,
      email,
      password: hashedPassword,
      name,
      role: 'admin',
      createdAt: new Date().toISOString(),
      createdBy: currentUser.id,
      permissions: ['cars_management', 'users_view']
    }
    
    await kv.set(`admin:${email}`, adminData)
    await kv.set(`user:${adminId}`, adminData)
    
    return c.json({ 
      admin: {
        id: adminData.id,
        email: adminData.email,
        name: adminData.name,
        role: adminData.role
      }
    })
  } catch (error) {
    console.log('Create admin error:', error)
    return c.json({ error: 'Failed to create admin' }, 500)
  }
})

// جلب جميع السيارات (مع التحقق من الصلاحيات)
app.get('/make-server-1c846586/cars', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    let userRole = 'guest'
    
    if (accessToken) {
      const sessionData = await kv.get(`session:${accessToken}`)
      if (sessionData && new Date(sessionData.expiresAt) > new Date()) {
        userRole = sessionData.role
      }
    }
    
    const cars = await kv.getByPrefix('car:')
    
    // فلترة السيارات حسب دور المستخدم
    let filteredCars = cars || []
    if (userRole === 'guest' || userRole === 'user') {
      filteredCars = filteredCars.filter(car => !car.sold)
    }
    
    return c.json({ cars: filteredCars })
  } catch (error) {
    console.log('Error fetching cars:', error)
    return c.json({ error: 'Failed to fetch cars', details: error }, 500)
  }
})

// باقي الendpoints للسيارات (مع التحقق من الصلاحيات)
app.get('/make-server-1c846586/cars/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const car = await kv.get(`car:${id}`)
    
    if (!car) {
      return c.json({ error: 'Car not found' }, 404)
    }
    
    return c.json({ car })
  } catch (error) {
    console.log('Error fetching car:', error)
    return c.json({ error: 'Failed to fetch car', details: error }, 500)
  }
})

// البحث في السيارات
app.get('/make-server-1c846586/cars/search/:query', async (c) => {
  try {
    const query = decodeURIComponent(c.req.param('query')).toLowerCase()
    const allCars = await kv.getByPrefix('car:')
    
    const filteredCars = allCars.filter((car: any) => {
      return (
        car.name?.toLowerCase().includes(query) ||
        car.brand?.toLowerCase().includes(query) ||
        car.model?.toLowerCase().includes(query) ||
        car.description?.toLowerCase().includes(query) ||
        car.year?.toString().includes(query) ||
        car.specifications?.color?.toLowerCase().includes(query) ||
        car.specifications?.fuelType?.toLowerCase().includes(query) ||
        car.specifications?.condition?.toLowerCase().includes(query)
      )
    })
    
    return c.json({ cars: filteredCars })
  } catch (error) {
    console.log('Error searching cars:', error)
    return c.json({ error: 'Search failed', details: error }, 500)
  }
})

// إضافة سيارة جديدة (مدير فقط)
app.post('/make-server-1c846586/cars', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    const userData = await kv.get(`user:${sessionData.userId}`)
    if (!userData || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
      return c.json({ error: 'Insufficient permissions' }, 403)
    }
    
    const carData = await c.req.json()
    const carId = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const car = {
      ...carData,
      id: carId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: userData.id
    }
    
    await kv.set(`car:${carId}`, car)
    
    return c.json({ car })
  } catch (error) {
    console.log('Error creating car:', error)
    return c.json({ error: 'Failed to create car', details: error }, 500)
  }
})

// تعديل سيارة (مدير فقط)
app.put('/make-server-1c846586/cars/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    const userData = await kv.get(`user:${sessionData.userId}`)
    if (!userData || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
      return c.json({ error: 'Insufficient permissions' }, 403)
    }
    
    const id = c.req.param('id')
    const updates = await c.req.json()
    
    const existingCar = await kv.get(`car:${id}`)
    if (!existingCar) {
      return c.json({ error: 'Car not found' }, 404)
    }
    
    const updatedCar = {
      ...existingCar,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
      updatedBy: userData.id
    }
    
    await kv.set(`car:${id}`, updatedCar)
    
    return c.json({ car: updatedCar })
  } catch (error) {
    console.log('Error updating car:', error)
    return c.json({ error: 'Failed to update car', details: error }, 500)
  }
})

// حذف سيارة (مدير فقط)
app.delete('/make-server-1c846586/cars/:id', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    const userData = await kv.get(`user:${sessionData.userId}`)
    if (!userData || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
      return c.json({ error: 'Insufficient permissions' }, 403)
    }
    
    const id = c.req.param('id')
    
    const existingCar = await kv.get(`car:${id}`)
    if (!existingCar) {
      return c.json({ error: 'Car not found' }, 404)
    }
    
    await kv.del(`car:${id}`)
    
    return c.json({ message: 'Car deleted successfully' })
  } catch (error) {
    console.log('Error deleting car:', error)
    return c.json({ error: 'Failed to delete car', details: error }, 500)
  }
})

// تحميل صورة (مستخدمين مسجلين فقط)
app.post('/make-server-1c846586/upload', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    const userData = await kv.get(`user:${sessionData.userId}`)
    if (!userData || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
      return c.json({ error: 'Insufficient permissions' }, 403)
    }
    
    const formData = await c.req.formData()
    const file = formData.get('file') as File
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400)
    }
    
    // التحقق من نوع الملف
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return c.json({ error: 'Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed.' }, 400)
    }
    
    // التحقق من حجم الملف (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      return c.json({ error: 'File too large. Maximum size is 10MB.' }, 400)
    }
    
    const bucketName = 'make-1c846586-car-images'
    const fileName = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}.${file.name.split('.').pop()}`
    
    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })
    
    if (error) {
      console.log('Upload error:', error)
      return c.json({ error: 'Failed to upload file', details: error }, 500)
    }
    
    // إنشاء رابط موقع للصورة
    const { data: signedUrlData } = await supabase.storage
      .from(bucketName)
      .createSignedUrl(fileName, 60 * 60 * 24 * 365) // سنة واحدة
    
    return c.json({ 
      path: data.path,
      url: signedUrlData?.signedUrl,
      fileName
    })
  } catch (error) {
    console.log('Upload server error:', error)
    return c.json({ error: 'Upload failed', details: error }, 500)
  }
})

// حذف صورة (مدير فقط)
app.delete('/make-server-1c846586/upload/:fileName', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    const userData = await kv.get(`user:${sessionData.userId}`)
    if (!userData || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
      return c.json({ error: 'Insufficient permissions' }, 403)
    }
    
    const fileName = c.req.param('fileName')
    const bucketName = 'make-1c846586-car-images'
    
    const { error } = await supabase.storage
      .from(bucketName)
      .remove([fileName])
    
    if (error) {
      console.log('Delete file error:', error)
      return c.json({ error: 'Failed to delete file', details: error }, 500)
    }
    
    return c.json({ message: 'File deleted successfully' })
  } catch (error) {
    console.log('Delete file server error:', error)
    return c.json({ error: 'File deletion failed', details: error }, 500)
  }
})

// إحصائيات للمدير
app.get('/make-server-1c846586/stats', async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1]
    
    if (!accessToken) {
      return c.json({ error: 'No access token provided' }, 401)
    }
    
    const sessionData = await kv.get(`session:${accessToken}`)
    if (!sessionData) {
      return c.json({ error: 'Invalid session' }, 401)
    }

    const userData = await kv.get(`user:${sessionData.userId}`)
    if (!userData || (userData.role !== 'admin' && userData.role !== 'super_admin')) {
      return c.json({ error: 'Insufficient permissions' }, 403)
    }
    
    const allCars = await kv.getByPrefix('car:')
    const allUsers = await kv.getByPrefix('user:')
    const allSessions = await kv.getByPrefix('session:')
    
    const activeSessions = allSessions.filter(session => 
      new Date(session.expiresAt) > new Date()
    )
    
    const stats = {
      cars: {
        total: allCars.length,
        available: allCars.filter((car: any) => !car.sold).length,
        sold: allCars.filter((car: any) => car.sold).length,
        brands: [...new Set(allCars.map((car: any) => car.brand))].length,
        totalValue: allCars.reduce((sum: number, car: any) => sum + (car.price || 0), 0),
        recentlyAdded: allCars.filter((car: any) => {
          const createdAt = new Date(car.createdAt)
          const weekAgo = new Date()
          weekAgo.setDate(weekAgo.getDate() - 7)
          return createdAt > weekAgo
        }).length
      },
      users: {
        total: allUsers.filter(user => user.role === 'user').length,
        admins: allUsers.filter(user => user.role === 'admin' || user.role === 'super_admin').length,
        activeUsers: activeSessions.filter(session => session.role === 'user').length,
        newThisWeek: allUsers.filter(user => {
          const createdAt = new Date(user.createdAt)
          const weekAgo = new Date()
          weekAgo.setDate(weekAgo.getDate() - 7)
          return createdAt > weekAgo && user.role === 'user'
        }).length
      }
    }
    
    return c.json({ stats })
  } catch (error) {
    console.log('Error fetching stats:', error)
    return c.json({ error: 'Failed to fetch statistics', details: error }, 500)
  }
})

console.log('Car dealership server starting...')

serve(app.fetch)