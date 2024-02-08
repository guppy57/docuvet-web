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
import { Input } from "@/components/ui/input";
import Container from "@/components/Container";
import ChangeTitleSkeleton from "@/components/settings/ChangeTitleSkeleton";
import SectionDivider from "@/components/SectionDivider";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowLineUpRight } from "@phosphor-icons/react/dist/ssr";
import { z } from "zod";
import { getClinic, updateClinic } from "@/lib/clinics";
import { useCookies } from "react-cookie";
import { useAtom } from "jotai";
import { accountStore } from "@/stores/account";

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
      clinic_id,
      name,
      address1,
      address2,
      city,
      state,
      zip,
      country
    }: {
      clinic_id: number,
      name?: string,
      address1?: string,
      address2?: string,
      city?: string,
      state?: string,
      zip?: string,
      country?: string
    }) => {
      const data = await updateClinic({
        key: cookies.kreative_id_key,
        name,
        clinic_id,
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
  });

  const clinicNameForm = useForm<z.infer<typeof clinicNameFormSchema>>({
    resolver: zodResolver(clinicNameFormSchema),
    defaultValues: {
      name: data?.clinic.name || "",
    },
  });

  function onSubmitClinicName(values: z.infer<typeof clinicNameFormSchema>) {
    mutate({ clinic_id: data?.clinic.id, name: values.name });
  }

  useEffect(() => {
    clinicNameForm.reset({
      name: data?.clinic.name || "",
    });
  }, [isLoading, clinicNameForm, data]);

  return (
    <Container>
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
    </Container>
  );
}
