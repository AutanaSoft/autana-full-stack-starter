import type { SignUpRequest } from '@autana/schemas/auth/sign-up-request'
import { Alert, AlertDescription } from '@autana/ui/components/alert'
import { Button } from '@autana/ui/components/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@autana/ui/components/field'
import { Input } from '@autana/ui/components/input'
import { Spinner } from '@autana/ui/components/spinner'
import { cn } from '@autana/ui/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link } from 'react-router'

import { authPaths } from '../paths'
import { signUpFormSchema } from '../utils/sign-up-form-schema'
import { PasswordInput } from './password-input'

type SignUpFormProps = Omit<ComponentProps<'div'>, 'onSubmit'> & {
  /** Receives the values once they pass the schema, without the password confirmation. */
  onSubmit: (values: SignUpRequest) => void
  isPending?: boolean
  /** Message of a failed submission, shown above the fields. */
  error?: string
}

export function SignUpForm({ onSubmit, isPending = false, error, className, ...props }: SignUpFormProps) {
  const form = useForm({
    resolver: zodResolver(signUpFormSchema),
    defaultValues: { username: '', name: '', email: '', password: '', confirmPassword: '' },
  })

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <div className="grid gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Create an account</h1>
        <p className="text-sm text-muted-foreground">Enter your details to get access to the dashboard.</p>
      </div>
      {error && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <CircleAlertIcon />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {/* noValidate: the schema validates every field, so the browser does not show its own messages first. */}
      <form
        onSubmit={form.handleSubmit(({ username, name, email, password }) =>
          onSubmit({ username, name, email, password })
        )}
        noValidate
      >
        <FieldGroup>
          <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>First and last name</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="text"
                    autoComplete="name"
                    placeholder="John Doe"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              name="username"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Username</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    type="text"
                    autoComplete="username"
                    placeholder="john_doe"
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            {/* One hint for the row, so the two fields keep the same height. */}
            <FieldDescription className="-mt-2 sm:col-span-2">
              Username: 2 to 20 letters, numbers, &quot;.&quot;, &quot;_&quot; or &quot;-&quot;.
            </FieldDescription>
          </div>
          <Controller
            name="email"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="email"
                  autoComplete="email"
                  placeholder="m@example.com"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="password"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                <PasswordInput
                  {...field}
                  id={field.name}
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                <FieldDescription>8 to 64 characters.</FieldDescription>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Controller
            name="confirmPassword"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Confirm password</FieldLabel>
                <PasswordInput
                  {...field}
                  id={field.name}
                  autoComplete="new-password"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Field>
            <Button type="submit" size="lg" className="w-full" disabled={isPending}>
              {isPending && <Spinner />}
              {isPending ? 'Creating account…' : 'Create account'}
            </Button>
            <FieldDescription className="text-center">
              Already have an account? <Link to={authPaths.signIn}>Sign in</Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
