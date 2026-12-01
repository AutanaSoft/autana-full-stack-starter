import { type SignInRequest, signInRequestSchema } from '@autana/schemas/auth/sign-in-request'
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
import { PasswordInput } from './password-input'

type SignInFormProps = Omit<ComponentProps<'div'>, 'onSubmit'> & {
  /** Receives the values once they pass the schema. */
  onSubmit: (values: SignInRequest) => void
  isPending?: boolean
  /** Message of a failed submission, shown above the fields. */
  error?: string
}

export function SignInForm({ onSubmit, isPending = false, error, className, ...props }: SignInFormProps) {
  const form = useForm({
    resolver: zodResolver(signInRequestSchema),
    defaultValues: { email: '', password: '' },
  })

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <div className="grid gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-sm text-muted-foreground">Sign in with your email and password.</p>
      </div>
      {error && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
          <CircleAlertIcon />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {/* noValidate: the schema validates every field, so the browser does not show its own messages first. */}
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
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
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Field>
            <Button type="submit" size="lg" className="w-full" disabled={isPending}>
              {isPending && <Spinner />}
              {isPending ? 'Signing in…' : 'Sign in'}
            </Button>
            <FieldDescription className="text-center">
              Don&apos;t have an account? <Link to={authPaths.signUp}>Sign up</Link>
            </FieldDescription>
          </Field>
        </FieldGroup>
      </form>
    </div>
  )
}
