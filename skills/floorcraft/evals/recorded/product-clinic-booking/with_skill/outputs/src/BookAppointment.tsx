export function BookAppointment({ errors, pending, onSubmit }: { errors: Record<string, string>; pending: boolean; onSubmit: () => void }) {
  return (
    <form noValidate onSubmit={onSubmit}>
      <label htmlFor="patient">Patient name</label>
      <input aria-describedby="patient-error" aria-invalid={Boolean(errors.patient)} id="patient" />
      <p id="patient-error" role="alert">{errors.patient}</p>
      <label htmlFor="phone">Phone</label>
      <input aria-describedby="phone-error" id="phone" type="tel" />
      <p id="phone-error">{errors.phone}</p>
      <button aria-busy={pending} type="submit">{pending ? "Booking appointment" : "Book appointment"}</button>
    </form>
  );
}
