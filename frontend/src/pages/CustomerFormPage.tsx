import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { customerInputSchema, type CustomerInput } from '@mba/shared';
import { Async, ErrorBanner, PageHeader, TextField } from '../components/ui';
import { useCreateCustomer, useCustomer, useUpdateCustomer } from '../lib/hooks';

export default function CustomerFormPage() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const existing = useCustomer(id);
  const create = useCreateCustomer();
  const update = useUpdateCustomer();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CustomerInput>({
    resolver: zodResolver(customerInputSchema),
    defaultValues: { name: '', phone: '', email: '', address: '' },
  });

  useEffect(() => {
    if (existing.data) {
      const { name, phone, email, address } = existing.data;
      reset({ name, phone, email, address });
    }
  }, [existing.data, reset]);

  const onSubmit = async (values: CustomerInput) => {
    try {
      if (isEdit) await update.mutateAsync({ id: id!, input: values });
      else await create.mutateAsync(values);
      navigate('/customers');
    } catch {
      /* the error is shown in the banner below */
    }
  };

  const form = (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card max-w-xl space-y-4">
      <ErrorBanner error={isEdit ? update.error : create.error} />
      <TextField label="Name" error={errors.name?.message} {...register('name')} />
      <TextField label="Phone" type="tel" error={errors.phone?.message} {...register('phone')} />
      <TextField label="Email" type="email" error={errors.email?.message} {...register('email')} />
      <TextField label="Address" error={errors.address?.message} {...register('address')} />
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save customer'}
        </button>
        <Link to="/customers" className="btn btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );

  return (
    <div>
      <PageHeader title={isEdit ? 'Edit customer' : 'New customer'} />
      {isEdit ? <Async query={existing}>{() => form}</Async> : form}
    </div>
  );
}
