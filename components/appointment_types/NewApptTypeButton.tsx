import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog2";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { createAppointmentType } from "@/lib/appointment_types";
import { useCookies } from "react-cookie";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { DialogFooter } from "../ui/dialog";
import { getFields } from "@/lib/fields";

interface NewTypeButtonProps {
  invalidate: () => void;
  isSubscribed: boolean;
}

const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  additional_description: z.string().optional(),
  // these are technically the 'categories' but i didn't want to change them right now
  fields: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one field.",
  }),
});

export default function NewMemberButton(props: NewTypeButtonProps) {
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const fieldsQuery = useQuery({
    queryKey: ["fields"],
    queryFn: async () => {
      return await getFields(cookies.kreative_id_key);
    },
  });

  // returns grouped and sorted CATEGORIES from the db.Field table
  function getCategoriesFromFields(): any {
    const values: any[] = [];
    const fields = fieldsQuery.data.fields;
    const groupedByCategories = _.groupBy(fields, "category");
    const sortedCategories = _.sortBy(
      Object.keys(groupedByCategories),
      (item) => item.toLowerCase()
    );

    sortedCategories.map((category) => {
      values.push({ id: category, label: category });
    });

    return { values, groupedByCategories };
  }

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      const field_ids: number[] = [];

      data.fields.map((field) => {
        // get a list of field_ids for the category
        const category = getCategoriesFromFields().groupedByCategories[field];
        category.map((item: any) => {
          field_ids.push(item.id);
        });
      });

      const type = {
        title: data.title,
        additional_description: data.additional_description,
        field_ids,
      };

      console.log(type);

      // return await createAppointmentType({
      //   key: cookies.kreative_id_key,
      //   isSubscribed: props.isSubscribed,
      // });
    },
    onSuccess: () => {
      queryClient
        .invalidateQueries({ queryKey: ["appointment_types"] })
        .then(() => {
          toast({
            title: "New Appointment Type created! 🎉",
          });
          setTimeout(() => {
            setOpen(false);
          }, 300);
        });
    },
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      title: "",
      additional_description: "",
      fields: [],
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  useEffect(() => {
    form.reset();
  }, [form, form.formState.isSubmitSuccessful]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={"ghost"} size={"icon"}>
          <Plus className="w-4 h-4 text-neutrals-8" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add new Appointment Type</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-4 mt-4"
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <div>
                    <FormControl>
                      <Input placeholder="Appointment Type title" {...field} />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="additional_description"
              render={({ field }) => (
                <FormItem>
                  <div>
                    <FormControl>
                      <Textarea
                        placeholder="Additional description"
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
              name="fields"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Sections</FormLabel>
                  </div>
                  {getCategoriesFromFields().values.map(
                    (item: { id: number; label: string }) => (
                      <FormField
                        key={item.id}
                        control={form.control}
                        name="fields"
                        render={({ field }) => {
                          return (
                            <FormItem
                              key={item.id}
                              className="flex flex-row items-start space-x-3 space-y-0"
                            >
                              <FormControl>
                                <Checkbox
                                  checked={field.value?.includes(
                                    item.id.toString()
                                  )}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([
                                          ...field.value,
                                          item.id,
                                        ])
                                      : field.onChange(
                                          field.value?.filter(
                                            (value) =>
                                              value !== item.id.toString()
                                          )
                                        );
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="font-normal">
                                {item.label}
                              </FormLabel>
                            </FormItem>
                          );
                        }}
                      />
                    )
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="submit" className="w-full">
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
                  "Create Appointment Type"
                )}
              </Button>
              <DialogClose className="hidden" id="new_user_close_btn" asChild>
                <Button type="button" variant="secondary">
                  Close
                </Button>
              </DialogClose>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
