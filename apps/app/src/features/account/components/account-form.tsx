import { type UpdateUserRequest, updateUserRequestSchema } from '@autana/schemas/auth/update-user-request'
import { Alert, AlertDescription } from '@autana/ui/components/alert'
import { Button } from '@autana/ui/components/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@autana/ui/components/card'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@autana/ui/components/field'
import { Input } from '@autana/ui/components/input'
import { Spinner } from '@autana/ui/components/spinner'
import { cn } from '@autana/ui/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlertIcon, CircleCheckIcon } from 'lucide-react'
import { Controller, useForm } from 'react-hook-form'

type AccountFormProps = {
  /** Current values. When they change, the form shows them and has no pending changes. */
  values: UpdateUserRequest
  onSubmit: (values: UpdateUserRequest) => void
  isPending?: boolean
  /** The last submission succeeded: shown until the user edits the form again. */
  isSaved?: boolean
  /** Message of a failed submission, shown above the fields. */
  error?: string
  className?: string
}

export function AccountForm({
  values,
  onSubmit,
  isPending = false,
  isSaved = false,
  error,
  className,
}: AccountFormProps) {
  const form = useForm({
    resolver: zodResolver(updateUserRequestSchema),
    values,
  })
  const isDirty = form.formState.isDirty

  return (
    // noValidate: the schema validates every field, so the browser does not show its own messages first.
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className={cn('flex', className)}>
      <Card className="flex-1">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Change the name shown in the dashboard and the username you sign in with.</CardDescription>
        </CardHeader>
        <CardContent className="grid flex-1 content-start gap-5">
          {error && (
            <Alert variant="destructive" className="border-destructive/30 bg-destructive/5">
              <CircleAlertIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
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
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-between gap-4 py-3">
          <p role="status" className="flex items-center gap-1.5 text-sm text-success">
            {isSaved && !isDirty && (
              <>
                <CircleCheckIcon className="size-4" />
                Changes saved
              </>
            )}
          </p>
          <Button type="submit" disabled={isPending || !isDirty}>
            {isPending && <Spinner />}
            {isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
