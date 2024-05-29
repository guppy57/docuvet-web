import Link from "next/link";
import { useEffect } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { useCookies } from "react-cookie";
import { useForm } from "react-hook-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getSpecies } from "@/lib/species";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAtom } from "jotai";
import { clinicStore } from "@/stores/clinic";
import { updateClinic } from "@/lib/clinics";
import PatientAvatar from "@/components/patients/PatientAvatar";
import IClinicSpecies from "@/types/IClinicSpecies";

const formSchema = z.object({
  species: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one species.",
  }),
});

interface SpeciesEditorProps {
  isAdmin: boolean;
}

export default function SpeciesEditor(props: SpeciesEditorProps): JSX.Element {
  const [cookies] = useCookies(["kreative_id_key"]);
  const [clinic] = useAtom(clinicStore);
  const { toast } = useToast();

  const species = useQuery({
    queryKey: ["species"],
    queryFn: async () => {
      return await getSpecies({ key: cookies.kreative_id_key });
    },
  });

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (data: any) => {
      return await updateClinic({
        key: cookies.kreative_id_key,
        species: data.species.map((specie: string) => parseInt(specie)),
      });
    },
    onSuccess: () => {
      toast({
        title: "Species updated",
        description: "Your clinic's species have been updated.",
      });
    },
  });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      species:
        clinic !== undefined
          ? clinic?.species?.map((species) => species.id.toString())
          : [],
    },
  });

  useEffect(() => {
    form.reset({
      species:
        clinic !== undefined
          ? clinic?.species?.map((clinicSpecies: IClinicSpecies) =>
              clinicSpecies.species_id.toString()
            )
          : [],
    });
  }, [clinic, form]);

  function handleSubmit(data: z.infer<typeof formSchema>) {
    mutateAsync(data);
  }

  return (
    <div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField
            disabled={!props.isAdmin}
            control={form.control}
            name="species"
            render={() => (
              <FormItem>
                <h2 className="pb-2 text-2xl font-bold tracking-tight">
                  Species you serve
                </h2>
                <p className="text-neutrals-8 pb-4 text-md">
                  We use this setting to ensure you&apos;re able to access all
                  species-specific fields and sections (e.g. &apos;Hoof
                  Condition&apos; for equine). If there are any species you
                  serve that aren&apos;t listed here, please{" "}
                  <Link
                    href="https://support.kreativeusa.com/docuvet/#submit-issue"
                    className="underline text-neutrals-13 hover:text-brand-seafoam"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    shoot us a message here
                  </Link>
                  .
                </p>
                {species.isPending && (
                  <div className="grid grid-cols-4 gap-2">
                    <div className="space-y-2">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-start"
                        >
                          <Skeleton className="w-4 h-4 mr-2" />
                          <Skeleton className="w-[65%] h-4" />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      {Array.from({ length: 3 }).map((_, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-start"
                        >
                          <Skeleton className="w-4 h-4 mr-2" />
                          <Skeleton className="w-[65%] h-4" />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      {Array.from({ length: 2 }).map((_, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-start"
                        >
                          <Skeleton className="w-4 h-4 mr-2" />
                          <Skeleton className="w-[65%] h-4" />
                        </div>
                      ))}
                    </div>
                    <div className="space-y-2">
                      {Array.from({ length: 2 }).map((_, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-start"
                        >
                          <Skeleton className="w-4 h-4 mr-2" />
                          <Skeleton className="w-[65%] h-4" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="rounded-xl p-6 bg-white border border-neutrals-4">
                  <div className="grid grid-cols-4 gap-2">
                    {species.isSuccess &&
                      species.data &&
                      species.data.species.map((species: any) => (
                        <FormField
                          key={species.id}
                          control={form.control}
                          name="species"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={species.id}
                                className="flex flex-row items-start space-x-3 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(
                                      species.id.toString()
                                    )}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([
                                            ...field.value,
                                            species.id.toString(),
                                          ])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) =>
                                                value !== species.id.toString()
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="font-normal">
                                  <div className="flex items-center justify-start">
                                    <PatientAvatar
                                      speciesName={species.name}
                                      className="w-5 h-5 mr-2"
                                    />
                                    {species.name}
                                  </div>
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                  </div>
                </div>
              </FormItem>
            )}
          />
          <div className="flex justify-start mt-8">
            <Button
              disabled={!props.isAdmin || isPending}
              type="submit"
              animated
            >
              {isPending ? (
                <div className="flex items-center justify-center">
                  <Spinner size="small" className="text-white mr-2" />
                  <span>Updating...</span>
                </div>
              ) : (
                "Update your species"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
