import { Schema, model, type HydratedDocument, type Model } from 'mongoose';
import bcrypt from 'bcryptjs';

export type Role = 'user' | 'admin';

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: Role;
}

interface IUserMethods {
  comparePassword(candidate: string): Promise<boolean>;
}

type UserModel = Model<IUser, object, IUserMethods>;
export type UserDocument = HydratedDocument<IUser, IUserMethods>;

const userSchema = new Schema<IUser, UserModel, IUserMethods>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true },
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.method('comparePassword', function (this: UserDocument, candidate: string) {
  return bcrypt.compare(candidate, this.password);
});

export function toPublicUser(user: UserDocument) {
  return { id: user.id as string, name: user.name, email: user.email, role: user.role };
}

export const User = model<IUser, UserModel>('User', userSchema);
