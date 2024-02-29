import _ from "lodash";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import {
  deleteAppointmentType,
  editAppointmentType,
} from "@/lib/appointment_types";
import { getFields } from "@/lib/fields";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { z } from "zod";
import {
  PencilSimpleLine,
  TrashSimple,
  Note,
} from "@phosphor-icons/react/dist/ssr";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog2";

interface Field {
  id: number;
  title: string;
  description: string;
  category: string;
}

interface SingleTypeProps {
  isAdmin: boolean;
  typeId: number;
  title: string;
  additional_description: string;
  clinic_id: number;
  fields: Field[];
}

const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  additional_description: z.string().optional(),
  // these are technically the 'categories' but i didn't want to change them right now
  fields: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one field.",
  }),
});

export default function SingleType(props: SingleTypeProps) {
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const queryClient = useQueryClient();
  const { toast } = useToast();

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

  // returns grouped and sorted CATEGORIES for the Appointment Type
  function getGroups(): any {
    const groupedFields = _.groupBy(props.fields, "category");
    const sortedKeys = _.sortBy(Object.keys(groupedFields), (item) =>
      item.toLowerCase()
    );
    return { sortedKeys, groupedFields };
  }

  const deleteType = useMutation({
    mutationFn: async () => {
      return await deleteAppointmentType(cookies.kreative_id_key, props.typeId);
    },
    onSuccess: () => {
      queryClient
        .invalidateQueries({ queryKey: ["appointment_types"] })
        .then(() => {
          toast({
            title: `"${props.title}" deleted successfully!`,
            description: `The appointment type has been deleted successfully.`,
          });
        });
    },
  });

  const editType = useMutation({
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
        title: data.title || props.title,
        additional_description:
          data.additional_description || props.additional_description,
        field_ids,
      };

      return await editAppointmentType(
        cookies.kreative_id_key,
        props.typeId,
        type
      );
    },
    onSuccess: () => {
      queryClient
        .invalidateQueries({ queryKey: ["appointment_types"] })
        .then(() => {
          setOpen(false);
          toast({
            title: "Appointment Type edited successfully!",
            description: `The appointment type ${props.title} has been successfully modified!.`,
          });
        });
    },
  });

  const handleDelete = () => {
    deleteType.mutate();
  };

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      title: props.title,
      additional_description: props.additional_description,
      fields: getGroups().sortedKeys,
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    editType.mutate(data);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="rounded-xl bg-white border border-neutrals-4 w-full pt-6 pb-12 px-10">
        <div className="flex items-center justify-end space-x-1">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Note
                  weight="bold"
                  className="w-4 h-4 text-neutrals-8 mr-1 hover:cursor-pointer"
                />
              </TooltipTrigger>
              <TooltipContent className="w-[200px] p-4">
                <p className="text-sm font-bold pb-1">Description</p>
                <p className="text-[13px] text-neutrals-10">
                  {props.additional_description}
                </p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <DialogTrigger asChild>
                  <Button
                    variant={"ghost"}
                    size={"icon"}
                    disabled={!props.isAdmin}
                    className="text-neutrals-8"
                    animated
                  >
                    <PencilSimpleLine weight="bold" className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
              </TooltipTrigger>
              <TooltipContent className="w-[150px] p-2 flex items-center justify-center">
                <p className="text-[12px] text-neutrals-10 font-medium">
                  Edit Appointment Type
                </p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={"ghost"}
                  size={"icon"}
                  disabled={!props.isAdmin}
                  className="text-neutrals-8"
                  onClick={handleDelete}
                  animated
                >
                  <TrashSimple weight="bold" className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="w-[150px] p-2 flex items-center justify-center">
                <p className="text-[12px] text-red-600 font-medium">
                  Delete Appointment Type (irreversible)
                </p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <h2 className="text-2xl text-center font-bold tracking-tight">
          {props.title}
        </h2>
        {getGroups().sortedKeys.map((key: any) => (
          <div key={key} className="py-4">
            <p className="text-lg font-bold text-brand-forrest">{key}</p>
            <p className="flex flex-wrap">
              <span className="text-md font-bold mr-1.5">Includes: </span>
              {getGroups().groupedFields[key].map((field: any) => (
                <span key={field.id} className="text-md mr-1.5">
                  {field.title},
                </span>
              ))}
            </p>
          </div>
        ))}
      </div>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Appointment Type</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <Input placeholder="Appointment Type title" {...field} />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="additional_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <Textarea
                    placeholder="Appointment Type description"
                    {...field}
                  />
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
                  <span>Saving...</span>
                </div>
              ) : (
                "Save changes"
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
