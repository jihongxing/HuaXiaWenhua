# Sprint 1: 用户系统 - 设计文档

## 后端模块设计

### Auth 模块

```
src/modules/auth/
├── auth.module.ts
├── auth.controller.ts
├── auth.service.ts
├── dto/
│   ├── register.dto.ts
│   ├── login.dto.ts
│   ├── forgot-password.dto.ts
│   └── reset-password.dto.ts
├── guards/
│   ├── jwt-auth.guard.ts
│   └── roles.guard.ts
├── strategies/
│   └── jwt.strategy.ts
└── decorators/
    ├── current-user.decorator.ts
    └── roles.decorator.ts
```

### User 模块

```
src/modules/user/
├── user.module.ts
├── user.controller.ts
├── user.service.ts
├── dto/
│   ├── update-user.dto.ts
│   └── change-password.dto.ts
└── entities/
    └── user.entity.ts
```

## 数据模型

### User Entity

```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('increment', { type: 'bigint' })
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  @Exclude()
  passwordHash: string;

  @Column({ length: 50 })
  nickname: string;

  @Column({ name: 'avatar_url', nullable: true })
  avatarUrl: string;

  @Column({ type: 'text', nullable: true })
  bio: string;

  @Column({ name: 'hometown_region_id', nullable: true })
  hometownRegionId: number;

  @Column({ type: 'smallint', default: 1 })
  level: number;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ name: 'entry_count', type: 'int', default: 0 })
  entryCount: number;

  @Column({ name: 'edit_count', type: 'int', default: 0 })
  editCount: number;

  @Column({ length: 20, default: 'user' })
  role: string; // user | reviewer | admin

  @Column({ length: 20, default: 'active' })
  status: string; // active | muted | banned

  @Column({ name: 'muted_until', nullable: true })
  mutedUntil: Date;

  @Column({ name: 'last_login_at', nullable: true })
  lastLoginAt: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @DeleteDateColumn({ name: 'deleted_at' })
  deletedAt: Date;
}
```

## API 设计

### 注册接口

```typescript
// POST /api/v1/auth/register
// Request
{
  "email": "user@example.com",
  "password": "password123",
  "nickname": "用户昵称"
}

// Response 201
{
  "code": 0,
  "message": "注册成功",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "用户昵称",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

### 登录接口

```typescript
// POST /api/v1/auth/login
// Request
{
  "email": "user@example.com",
  "password": "password123"
}

// Response 200
{
  "code": 0,
  "message": "登录成功",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "nickname": "用户昵称",
    "avatar": "https://...",
    "role": "user",
    "level": 2,
    "points": 150,
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expiresIn": 604800
  }
}
```

### JWT 策略

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    private userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.userService.findById(payload.sub);
    if (!user || user.status === 'banned') {
      throw new UnauthorizedException();
    }
    return user;
  }
}
```

### 角色守卫

```typescript
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);
    
    if (!requiredRoles) {
      return true;
    }
    
    const { user } = context.switchToHttp().getRequest();
    return requiredRoles.includes(user.role);
  }
}
```

## 前端组件设计

### 页面组件

```
src/pages/
├── auth/
│   ├── Login.tsx
│   ├── Register.tsx
│   ├── ForgotPassword.tsx
│   └── ResetPassword.tsx
└── user/
    ├── UserCenter.tsx
    ├── Profile.tsx
    ├── MyEntries.tsx
    ├── MyFavorites.tsx
    └── Notifications.tsx
```

### 状态管理

```typescript
// store/authStore.ts
interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  updateUser: (data: UpdateUserData) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login({ email, password });
      const { token, ...user } = response.data;
      localStorage.setItem('token', token);
      set({ user, token, isAuthenticated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  logout: () => {
    localStorage.removeItem('token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  // ...
}));
```

### 路由守卫

```typescript
// components/common/PrivateRoute.tsx
export const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthStore();
  const location = useLocation();

  if (isLoading) {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
};
```

### 登录表单

```typescript
// pages/auth/Login.tsx
export const Login: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const [form] = Form.useForm();

  const onFinish = async (values: LoginFormValues) => {
    try {
      await login(values.email, values.password);
      const from = location.state?.from?.pathname || '/';
      navigate(from, { replace: true });
    } catch (error) {
      message.error(t('auth.loginFailed'));
    }
  };

  return (
    <div className="login-page">
      <Card className="login-card">
        <h1>{t('auth.login')}</h1>
        <Form form={form} onFinish={onFinish} layout="vertical">
          <Form.Item
            name="email"
            label={t('auth.email')}
            rules={[
              { required: true, message: t('auth.emailRequired') },
              { type: 'email', message: t('auth.emailInvalid') }
            ]}
          >
            <Input prefix={<MailOutlined />} />
          </Form.Item>
          
          <Form.Item
            name="password"
            label={t('auth.password')}
            rules={[{ required: true, message: t('auth.passwordRequired') }]}
          >
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={isLoading} block>
              {t('auth.login')}
            </Button>
          </Form.Item>
        </Form>
        
        <div className="login-links">
          <Link to="/forgot-password">{t('auth.forgotPassword')}</Link>
          <Link to="/register">{t('auth.register')}</Link>
        </div>
      </Card>
    </div>
  );
};
```

## 安全设计

### 密码加密

```typescript
// 使用 bcrypt 加密密码
const saltRounds = 10;
const hashedPassword = await bcrypt.hash(password, saltRounds);

// 验证密码
const isMatch = await bcrypt.compare(password, user.passwordHash);
```

### Token 管理

```typescript
// 生成 Token
const token = this.jwtService.sign({
  sub: user.id,
  email: user.email,
  role: user.role,
});

// Token 过期时间: 7天
// 刷新策略: 前端在 Token 过期前 1 天自动刷新
```

### 请求限流

```typescript
// 登录接口限流: 每 IP 每分钟最多 5 次
@Throttle(5, 60)
@Post('login')
async login(@Body() dto: LoginDto) {}
```

## 参考文档

- #[[file:docs/API接口文档.md]]
- #[[file:docs/数据库设计.md]]
- #[[file:docs/UI设计规范.md]]
