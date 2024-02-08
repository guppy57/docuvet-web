import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import Container from "@/components/Container";
import ChangeTitleSkeleton from "@/components/settings/ChangeTitleSkeleton";
import SectionDivider from "@/components/SectionDivider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLineUpRight, Lightbulb } from "@phosphor-icons/react/dist/ssr";
import { z } from "zod";
import { getClinic, updateClinic } from "@/lib/clinics";
import { useCookies } from "react-cookie";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";
import { on } from "events";

const clinicNameFormSchema = z.object({
  name: z.string().min(2, {
    message: "Title must be at least 2 characters long",
  }),
});

const addressFormSchema = z.object({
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
});

export default function ClinicContent() {
  const [account] = useAtom(accountStore);
  const [cookies] = useCookies(["kreative_id_key"]);

  const { isLoading, isSuccess, data } = useQuery({
    queryKey: ["clinic", account.ksn],
    queryFn: async () => {
      const data = await getClinic({
        key: cookies.kreative_id_key,
      });
      console.log(data);
      return data;
    },
  });

  const { mutate } = useMutation({
    mutationFn: async ({
      name,
      address1,
      address2,
      city,
      state,
      zip,
      country,
    }: {
      name?: string;
      address1?: string;
      address2?: string;
      city?: string;
      state?: string;
      zip?: string;
      country?: string;
    }) => {
      const data = await updateClinic({
        key: cookies.kreative_id_key,
        name,
        address: {
          address1,
          address2,
          city,
          state,
          zip,
          country,
        },
      });
      return data;
    },
    onSuccess: (data, variables, context) => {
      toast("Woohoo 🎉", {
        description: "Your clinic details have been been updated.",
      });
    },
  });

  const clinicNameForm = useForm<z.infer<typeof clinicNameFormSchema>>({
    resolver: zodResolver(clinicNameFormSchema),
    defaultValues: {
      name: data?.clinic.name || "",
    },
  });

  function onSubmitClinicName(values: z.infer<typeof clinicNameFormSchema>) {
    mutate({ name: values.name });
  }

  const addressForm = useForm<z.infer<typeof addressFormSchema>>({
    resolver: zodResolver(addressFormSchema),
    defaultValues: {
      address1: data?.clinic.address_1 || "",
      address2: data?.clinic.address_2 || "",
      city: data?.clinic.city || "",
      state: data?.clinic.state || "",
      zip: data?.clinic.zip || "",
      country: data?.clinic.country || "",
    },
  });

  function onSubmitAddress(values: z.infer<typeof addressFormSchema>) {
    mutate({
      address1: values.address1,
      address2: values.address2,
      city: values.city,
      state: values.state,
      zip: values.zip,
      country: values.country,
    });
  }

  useEffect(() => {
    clinicNameForm.reset({
      name: data?.clinic.name || "",
    });
    addressForm.reset({
      address1: data?.clinic.address_1 || "",
      address2: data?.clinic.address_2 || "",
      city: data?.clinic.city || "",
      state: data?.clinic.state || "",
      zip: data?.clinic.zip || "",
      country: data?.clinic.country || "",
    });
  }, [isLoading, clinicNameForm, addressForm, data]);

  return (
    <Container>
      <Alert className="mb-9">
        <Lightbulb className="h-4 w-4" />
        <AlertTitle>Heads up {account.firstName}</AlertTitle>
        <AlertDescription>
          This section can only be changed by administrators and affects your
          clinic as a whole. If you see an issue or need assistance please
          contact your clinic&apos;s administrator or contact our support team
          here or in the chat below.
        </AlertDescription>
      </Alert>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0">
        <div className="col-span-1">
          <Form {...clinicNameForm}>
            <h2 className="text-2xl font-bold tracking-tight pb-2">
              Clinic name
            </h2>
            <form
              onSubmit={clinicNameForm.handleSubmit(onSubmitClinicName)}
              className="space-y-8"
            >
              <FormField
                control={clinicNameForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    {isLoading ? <ChangeTitleSkeleton /> : null}
                    {isSuccess ? (
                      <div>
                        <FormControl>
                          <Input
                            placeholder="Associate Veterinarian"
                            {...field}
                          />
                        </FormControl>
                        <FormDescription className="mt-3">
                          This will be viewable only to veterinarians and staff
                          in your clinic.
                        </FormDescription>
                      </div>
                    ) : null}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit">Update name</Button>
            </form>
          </Form>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-0 pt-14">
        <div className="col-span-1">
          <Form {...addressForm}>
            <h2 className="text-2xl font-bold tracking-tight pb-2">
              Clinic address
            </h2>
            <p className="text-sm text-neutrals-8 pb-4">
              This should be the physical address of your location and does not
              need to specifically be a billing address.
            </p>
            <form
              onSubmit={addressForm.handleSubmit(onSubmitAddress)}
              className="space-y-8"
            >
              <div className="space-y-2">
                <FormField
                  control={addressForm.control}
                  name="address1"
                  render={({ field }) => (
                    <FormItem>
                      {isLoading ? <ChangeTitleSkeleton /> : null}
                      {isSuccess ? (
                        <div>
                          <FormControl>
                            <Input placeholder="Address 1" {...field} />
                          </FormControl>
                        </div>
                      ) : null}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={addressForm.control}
                  name="address2"
                  render={({ field }) => (
                    <FormItem>
                      {isLoading ? <ChangeTitleSkeleton /> : null}
                      {isSuccess ? (
                        <div>
                          <FormControl>
                            <Input placeholder="Address 2" {...field} />
                          </FormControl>
                        </div>
                      ) : null}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={addressForm.control}
                    name="city"
                    render={({ field }) => (
                      <FormItem>
                        {isLoading ? <ChangeTitleSkeleton /> : null}
                        {isSuccess ? (
                          <div>
                            <FormControl>
                              <Input placeholder="City" {...field} />
                            </FormControl>
                          </div>
                        ) : null}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={addressForm.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        {isLoading ? <ChangeTitleSkeleton /> : null}
                        {isSuccess ? (
                          <div>
                            <FormControl>
                              <Input
                                placeholder="State or Province"
                                {...field}
                              />
                            </FormControl>
                          </div>
                        ) : null}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-1">
                    <FormField
                      control={addressForm.control}
                      name="zip"
                      render={({ field }) => (
                        <FormItem>
                          {isLoading ? <ChangeTitleSkeleton /> : null}
                          {isSuccess ? (
                            <div>
                              <FormControl>
                                <Input placeholder="Zip code" {...field} />
                              </FormControl>
                            </div>
                          ) : null}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="col-span-2">
                    <FormField
                      control={addressForm.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          {isLoading ? <ChangeTitleSkeleton /> : null}
                          {isSuccess ? (
                            <div>
                              <FormControl>
                                <Input placeholder="Country" {...field} />
                              </FormControl>
                            </div>
                          ) : null}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
              <Button type="submit">Update address</Button>
            </form>
          </Form>
        </div>
      </div>
    </Container>
  );
}
