import { MongooseModule, Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { GenderEnum, provider, RoleEnum } from '../../common/enum/user.enum';

@Schema({
  timestamps: true,
  collection: 'Users',
  toJSON: {
    transform: (_doc, ret: Record<string, unknown>) => {
      delete ret.password;
      return ret;
    },
  },
})
export class User {
  @Prop({ required: true, trim: true, minlength: 2 }) firstName!: string;
  @Prop({
    required: function (this: User) {
      return this.provider === provider.LOCAL;
    },
    trim: true,
    minlength: 2,
  })
  lastName!: string;
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email!: string;
  @Prop({
    required: function (this: User) {
      return this.provider === provider.LOCAL;
    },
    select: false,
  })
  password!: string;
  @Prop({ maxlength: 500 }) bio?: string;
  @Prop() profileImage?: string;
  @Prop({ type: [String] }) coverImages?: string[];
  @Prop() DOB?: Date;
  @Prop() confirmedAt?: Date;
  @Prop({ type: Number, enum: GenderEnum, default: GenderEnum.MALE })
  gender?: GenderEnum;
  @Prop({ type: Number, enum: RoleEnum, default: RoleEnum.USER })
  role?: RoleEnum;
  @Prop({ type: Number, enum: provider, default: provider.LOCAL })
  provider!: provider;
  @Prop({ default: false }) isVerified?: boolean;
  @Prop() changeCredentialsTime?: Date;
  createdAt!: Date;
  updatedAt!: Date;
}

export const userSchema = SchemaFactory.createForClass(User);
export const UserModel = MongooseModule.forFeature([
  { name: User.name, schema: userSchema },
]);
