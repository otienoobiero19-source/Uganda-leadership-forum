import { useEffect, useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Pause, Play } from "lucide-react";
import { COUNTRIES, DEFAULT_COUNTRY } from "@/lib/countries";
import { PHOTOS } from "@/lib/photos";
import {
  REGISTRATION_FIELDS,
  validateField,
  type RegistrationField,
  type RegistrationInput,
} from "@/lib/registration-schema";
import { registerForForum } from "@/lib/registrations.functions";
import { useSlideshow } from "@/hooks/use-slideshow";
import { PhotoSlide } from "./Photo";

const STORAGE_KEY = "ulf2027:pre-registered";

const EMPTY: RegistrationInput = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  country: DEFAULT_COUNTRY,
  city: "",
  organisation: "",
};

type Errors = Partial<Record<RegistrationField, string>>;

function PhotoReel() {
  const { index, playing, toggle } = useSlideshow(PHOTOS.length, 4000);
  return (
    <figure className="mt-10 max-w-xl">
      <div className="shadow-panel relative aspect-[3/2] overflow-hidden rounded-2xl border border-line">
        {PHOTOS.map((src, i) => (
          <PhotoSlide key={src} src={src} slot={i + 2} active={i === index} />
        ))}
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause photos" : "Play photos"}
          className="absolute bottom-3 right-3 flex size-8 items-center justify-center rounded-full border border-foreground/50 bg-background/70 text-foreground transition-colors hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-gold"
        >
          {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
        </button>
      </div>
      <figcaption className="mt-4 text-sm text-muted-foreground">
        Moments from the East Africa Regional Conference
      </figcaption>
    </figure>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Success({ firstName }: { firstName: string }) {
  return (
    <div role="status" className="py-6 text-center">
      <p className="display text-5xl font-extrabold leading-none text-gold sm:text-6xl">You&rsquo;re in!</p>
      <p className="display mt-5 text-xl font-semibold">
        Thank you{firstName ? `, ${firstName}` : ""}!
      </p>
      <p className="mx-auto mt-4 max-w-sm leading-relaxed text-muted-foreground">
        Pre-registration received. Watch your inbox for venue and programme details. Share the
        forum with a friend!
      </p>
    </div>
  );
}

function RegistrationForm({ onSuccess }: { onSuccess: (firstName: string) => void }) {
  const [values, setValues] = useState<RegistrationInput>(EMPTY);
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const register = useServerFn(registerForForum);
  const mutation = useMutation({
    mutationFn: (input: RegistrationInput & { website: string }) => register({ data: input }),
    onSuccess: (result, input) => {
      if (result.ok) {
        onSuccess(input.first_name.trim());
      } else if (result.reason === "duplicate") {
        setErrors((e) => ({
          ...e,
          email: "This email is already pre-registered. You're on the list!",
        }));
        formRef.current?.querySelector<HTMLElement>("#reg-email")?.focus();
      } else {
        setFormError("We couldn't save your pre-registration. Please try again in a moment.");
      }
    },
    onError: () => {
      setFormError("We couldn't save your pre-registration. Please check your connection and try again.");
    },
  });

  const setError = (field: RegistrationField, message: string | undefined) =>
    setErrors((e) => {
      const { [field]: _removed, ...rest } = e;
      return message ? { ...rest, [field]: message } : rest;
    });

  const bind = (field: RegistrationField) => ({
    id: `reg-${field}`,
    name: field,
    value: values[field],
    required: true,
    "aria-invalid": errors[field] ? true : undefined,
    "aria-describedby": errors[field] ? `reg-${field}-error` : undefined,
    onChange: (e: { target: { value: string } }) => {
      const value = e.target.value;
      setValues((v) => ({ ...v, [field]: value }));
      if (errors[field]) setError(field, validateField(field, value));
    },
    onBlur: () => setError(field, validateField(field, values[field])),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (mutation.isPending) return;
    setFormError(null);
    const next: Errors = {};
    for (const field of REGISTRATION_FIELDS) {
      const message = validateField(field, values[field]);
      if (message) next[field] = message;
    }
    setErrors(next);
    const firstInvalid = REGISTRATION_FIELDS.find((f) => next[f]);
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`#reg-${firstInvalid}`)?.focus();
      return;
    }
    mutation.mutate({ ...values, website });
  };

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="mt-6 grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="reg-first_name" label="First name" error={errors.first_name}>
          <input {...bind("first_name")} type="text" autoComplete="given-name" maxLength={80} className="field" />
        </Field>
        <Field id="reg-last_name" label="Last name" error={errors.last_name}>
          <input {...bind("last_name")} type="text" autoComplete="family-name" maxLength={80} className="field" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="reg-email" label="Email" error={errors.email}>
          <input {...bind("email")} type="email" inputMode="email" autoComplete="email" maxLength={255} className="field" />
        </Field>
        <Field id="reg-phone" label="Phone number" error={errors.phone}>
          <input {...bind("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={30} className="field" />
        </Field>
      </div>
      <Field id="reg-country" label="Country" error={errors.country}>
        <select {...bind("country")} autoComplete="country-name" className="field">
          {COUNTRIES.map((country) => (
            <option key={country} value={country}>
              {country}
            </option>
          ))}
        </select>
      </Field>
      <Field id="reg-city" label="City" error={errors.city}>
        <input {...bind("city")} type="text" autoComplete="address-level2" maxLength={100} className="field" />
      </Field>
      <Field id="reg-organisation" label="University or organisation" error={errors.organisation}>
        <input {...bind("organisation")} type="text" autoComplete="organization" maxLength={160} className="field" />
      </Field>

      {/* Hidden from people; left empty by real visitors. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="reg-website">Website</label>
        <input
          id="reg-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {formError ? (
        <p role="alert" className="text-sm text-destructive">
          {formError}
        </p>
      ) : null}

      <button type="submit" disabled={mutation.isPending} className="btn-gold mt-2 w-full sm:w-fit">
        {mutation.isPending ? "Sending…" : "Pre-register now →"}
      </button>
    </form>
  );
}

export function RegistrationSection() {
  const [doneName, setDoneName] = useState<string | null>(null);

  // Remember a completed pre-registration on this device.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved !== null) setDoneName(saved);
    } catch {
      // Storage unavailable (private mode): the form simply shows again.
    }
  }, []);

  const handleSuccess = (firstName: string) => {
    setDoneName(firstName);
    try {
      window.localStorage.setItem(STORAGE_KEY, firstName);
    } catch {
      // ignore
    }
  };

  return (
    <section id="register" className="relative isolate scroll-mt-4 overflow-hidden bg-background">
      <div aria-hidden="true" className="topo absolute inset-0 -z-10" />
      <div className="safe-x mx-auto grid w-full max-w-6xl gap-14 py-20 sm:py-28 lg:grid-cols-2 lg:gap-16">
        <div>
          <h2 className="display text-4xl font-extrabold leading-[1.05] sm:text-6xl">
            Save your <span className="text-gold">seat.</span>
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
            Pre-register in under a minute. We&rsquo;ll email you the venue, programme and next
            steps as soon as they are confirmed.
          </p>
          <PhotoReel />
        </div>

        <div>
          <div className="shadow-panel relative overflow-hidden rounded-2xl border border-line border-t-4 border-t-gold bg-card p-6 sm:p-8">
            {doneName !== null ? (
              <Success firstName={doneName} />
            ) : (
              <>
                <h3 className="display text-2xl font-bold">Pre-registration</h3>
                <p className="mt-1 text-sm text-muted-foreground">All fields are required.</p>
                <RegistrationForm onSuccess={handleSuccess} />
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
