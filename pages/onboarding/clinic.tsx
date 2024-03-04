import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Steps from "@/components/onboarding/Steps";
import Authenticate from "@/components/Authenticate";
import Container from "@/components/Container";
import SectionDivider from "@/components/SectionDivider";
import Navbar from "@/components/onboarding/Navbar";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { clinicStore } from "@/stores/clinic";
import { useCookies } from "react-cookie";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClinicOnboarding } from "@/lib/clinics";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Title must be at least 2 characters long",
  }),
  clinicSize: z.string().min(1, {
    message: "Clinic size must be at least 1",
  }),
  address1: z.string().min(2, {
    message: "Address must be at least 2 characters long",
  }),
  address2: z.string().optional(),
  city: z.string().min(2, {
    message: "City must be at least 2 characters long",
  }),
  state: z.string().min(2, {
    message: "State must be at least 2 characters long",
  }),
  zip: z.string().min(2, {
    message: "Zip must be at least 2 characters long",
  }),
  country: z.string().min(2, {
    message: "Country must be at least 2 characters long",
  }),
  specialty: z.enum(
    [
      "equine",
      "small_animal",
      "production_animal",
      "exotic",
      "small_large_mix",
      "everything",
    ],
    {
      required_error: "Please select a speciality for your clinic",
    }
  ),
  title: z.string().min(2, {
    message: "Title must be at least 2 characters long",
  }),
  role: z.enum(["provider", "nonprovider"], {
    required_error: "Please select your role at your clinic",
  }),
  prefix: z.enum(["Dr.", "Mr.", "Ms.", "Mrs.", "Miss", "Rev.", "Sir"], {
    required_error: "Please select a prefix",
  }),
});

export default function OnboardingIndex() {
  const router = useRouter();
  const [account] = useAtom(accountStore);
  const [clinic, setClinic] = useAtom(clinicStore);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [steps] = useState([
    { id: "Step 1", name: "Kreative ID", status: "complete" },
    { id: "Step 2", name: "Clinic details", status: "current" },
    { id: "Step 3", name: "Appt types", status: "upcoming" },
    { id: "Step 4", name: "Team members", status: "upcoming" },
    { id: "Step 5", name: "Free trial 🎉", status: "upcoming" },
  ]);

  useEffect(() => {
    if (!account.roles) return;

    for (let i = 0; i < account.roles.length; i++) {
      if (account.roles[i].rid === "DOCUVET_SUBSCRIBER") {
        router.push("/dash/appointments");
      }
    }
  }, [account, router]);

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const response = await createClinicOnboarding({
        ...data,
        key: cookies.kreative_id_key,
        email: account?.email,
      });
      console.log(response);
      return response;
    },
    onSuccess: (data: any) => {
      setClinic({ id: data.data.clinic.id, name: data.data.clinic.name });
      router.push("/onboarding/appt-types");
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(data: z.infer<typeof formSchema>) {
    await mutateAsync(data);
  }

  return (
    <div>
      <Authenticate permissions={["DOCUVET_BASE"]}>
        <Navbar gradientStyle="2" />
        <Container>
          <Steps steps={steps} />
          <div className="mb-4">
            <span className="text-brand-forrest px-4 py-[6px] rounded-full border border-brand-forrest">
              Clinic details
            </span>
          </div>
          <h1 className="text-3xl font-bold pt-3 tracking-tight">
            Hi {account?.firstName} 👋, thank you for signing up for Kreative
            DocuVet! Let&apos;s get your profile and clinic setup.
          </h1>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="pt-12">
              <h2 className="pb-2 text-2xl font-bold tracking-tight">
                Your profile
              </h2>
              <p className="text-neutrals-8 pb-4 text-sm">
                This will only be viewable to your clinic and is used to improve
                your experience. Providers are users that record appointment
                audio and need to generate medical records.
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="col-span-1 flex items-center">
                  <p className="font-medium text-brand-forrest">
                    Tell us how we should address you{" "}
                  </p>
                  <ArrowRight
                    weight="bold"
                    className="text-brand-forrest w-4 h-4 ml-2"
                  />
                </div>
                <div className="col-span-1 flex items-center space-x-2">
                  <FormField
                    control={form.control}
                    name="prefix"
                    render={({ field }) => (
                      <FormItem>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Prefix..." />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Dr.">Dr.</SelectItem>
                            <SelectItem value="Mr.">Mr.</SelectItem>
                            <SelectItem value="Ms.">Ms.</SelectItem>
                            <SelectItem value="Mrs.">Mrs.</SelectItem>
                            <SelectItem value="Miss">Miss</SelectItem>
                            <SelectItem value="Rev.">Rev</SelectItem>
                            <SelectItem value="Sir">Sir</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <p className="font-medium tracking-tight text-xl">
                    {account.firstName + " " + account.lastName}
                  </p>
                </div>
                <div className="col-span-1">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <div>
                          <FormControl>
                            <Input placeholder="Your title" {...field} />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="col-span-1">
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Are you a provider or nonprovider?" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="provider">Provider</SelectItem>
                            <SelectItem value="nonprovider">
                              Nonprovider
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <SectionDivider />
              <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                <div className="col-span-1">
                  <h2 className="pb-2 text-2xl font-bold tracking-tight">
                    Clinic details
                  </h2>
                  <p className="text-neutrals-8 pb-4 text-sm">
                    This will only be viewable to your clinic and is used to
                    impeove your experience.
                  </p>
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <div>
                            <FormControl>
                              <Input placeholder="Clinic name" {...field} />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="clinicSize"
                      render={({ field }) => (
                        <FormItem>
                          <div>
                            <FormControl>
                              <Input
                                type="number"
                                placeholder="How many people work at your clinic?"
                                {...field}
                              />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="specialty"
                      render={({ field }) => (
                        <FormItem>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select your clinic's speciality..." />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="equine">Equine</SelectItem>
                              <SelectItem value="small_animal">
                                Small animal
                              </SelectItem>
                              <SelectItem value="production_animal">
                                Production animal
                              </SelectItem>
                              <SelectItem value="exotic">Exotic</SelectItem>
                              <SelectItem value="small_large_mix">
                                Small/Large mix
                              </SelectItem>
                              <SelectItem value="everything">
                                We see everything!
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
                <div className="col-span-1">
                  <h2 className="pb-2 text-2xl font-bold tracking-tight">
                    Clinic address
                  </h2>
                  <p className="text-neutrals-8 pb-4 text-sm">
                    This should be the physical address of your location and
                    does not need to specifically be a billing address.
                  </p>
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="address1"
                      render={({ field }) => (
                        <FormItem>
                          <div>
                            <FormControl>
                              <Input placeholder="Address 1" {...field} />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="address2"
                      render={({ field }) => (
                        <FormItem>
                          <div>
                            <FormControl>
                              <Input placeholder="Address 2" {...field} />
                            </FormControl>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <div>
                              <FormControl>
                                <Input placeholder="City" {...field} />
                              </FormControl>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
                          <FormItem>
                            <div>
                              <FormControl>
                                <Input
                                  placeholder="State or Province"
                                  {...field}
                                />
                              </FormControl>
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-1">
                        <FormField
                          control={form.control}
                          name="zip"
                          render={({ field }) => (
                            <FormItem>
                              <div>
                                <FormControl>
                                  <Input placeholder="Zip code" {...field} />
                                </FormControl>
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-2">
                        <FormField
                          control={form.control}
                          name="country"
                          render={({ field }) => (
                            <FormItem>
                              <div>
                                <FormControl>
                                  <Input placeholder="Country" {...field} />
                                </FormControl>
                              </div>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end pt-12">
                <Button type="submit" animated>
                  {form.formState.isSubmitting ? (
                    <div className="flex justify-center items-center space-x-3">
                      <motion.span
                        className="flex items-center w-5 h-5 border-2 border-white border-t-brand-forrest rounded-full"
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        role="status"
                      />
                      <span>Creating...</span>
                    </div>
                  ) : (
                    <span className="flex items-center space-x-2">
                      Create clinic
                      <ArrowRight weight="bold" className="w-4 h-4 ml-2" />
                    </span>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </Container>
      </Authenticate>
    </div>
  );
}
