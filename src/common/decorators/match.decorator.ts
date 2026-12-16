import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

@ValidatorConstraint({ name: 'Match_Between_Fields', async: false })
export class MatchBetweenFields implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments) {
    const field = args.constraints[0] as string | undefined;
    if (!field) return false;
    return (
      (args.object as Record<string, unknown>)[field] === value
    );
  }
  defaultMessage() {
    return 'Password and confirmation do not match';
  }
}

export function IsMatch(constraints: string[], options?: ValidationOptions) {
  return (object: object, propertyName: string) =>
    registerDecorator({
      target: object.constructor,
      propertyName,
      options,
      constraints,
      validator: MatchBetweenFields,
    });
}
