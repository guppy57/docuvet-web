import { useState } from "react";
import { useRouter } from "next/router";
import { useMutation } from "@tanstack/react-query";
import { ArrowRight } from "@phosphor-icons/react/dist/ssr";
import Steps from "@/components/onboarding/Steps";
import Authenticate from "@/components/Authenticate";
import Container from "@/components/Container";
import Navbar from "@/components/onboarding/Navbar";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { clinicStore } from "@/stores/clinic";
import { useCookies } from "react-cookie";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createClinic } from "@/lib/clinics";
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
  speciality: z.enum(
    [
      "equine",
      "small_animal",
      "food_animal",
      "exotic",
      "small_large_mix",
      "everything",
    ],
    {
      required_error: "Please select a speciality for your clinic",
    }
  ),
});

export default function OnboardingIndex() {
  const router = useRouter();
  const [account] = useAtom(accountStore);
  const [clinic, setClinic] = useAtom(clinicStore);
  const [cookies] = useCookies(["kreative_id_key"]);
  const [steps] = useState([
    { id: "Step 1", name: "Clinic details", status: "current" },
    { id: "Step 2", name: "Your profile", status: "upcoming" },
    { id: "Step 3", name: "Appt types", status: "upcoming" },
    { id: "Step 4", name: "Team members", status: "upcoming" },
    { id: "Step 5", name: "Free trial 🎉", status: "upcoming" },
  ]);

  const { mutate } = useMutation({
    mutationFn: async (data: z.infer<typeof formSchema>) => {
      const response = await createClinic({
        ...data,
        key: cookies.kreative_id_key,
        email: account?.email,
      });

      return response;
    },
    onSuccess: (data: any) => {
      console.log(data);
      setClinic({ name: data.name });
      router.push("/onboarding/your-profile");
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  async function onSubmit(data: z.infer<typeof formSchema>) {
    mutate(data);
  }

  return (
    <div>
      <Authenticate permissions={["DOCUVET_BASE"]}>
        <Navbar activeLink="onboarding" gradientType="light" />
        <Container>
          <Steps steps={steps} />
          <div className="mb-4">
            <span className="text-brand-forrest px-4 py-[6px] rounded-full border border-brand-forrest">
              Clinic details
            </span>
          </div>
          <h1 className="text-3xl font-bold pt-3 tracking-tight">
            Hi {account?.firstName + " " + account?.lastName}, thank you for
            signing up for Kreative DocuVet! Let&apos;s get your clinic setup.
          </h1>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="pt-12">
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
                      name="speciality"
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
                              <SelectItem value="equine">
                                Equine
                              </SelectItem>
                              <SelectItem value="small_animal">
                                Small animal
                              </SelectItem>
                              <SelectItem value="food_animal">
                                Food animal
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
                <Button type="submit">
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
