import _ from "lodash";
import { useState, useRef, useMemo } from "react";
import { useToast } from "@/components/ui/use-toast";
import { useQueryClient, useMutation, useQuery } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import {
  deleteAppointmentType,
  editAppointmentType,
} from "@/lib/appointment_types";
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
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import {
  Form,
  FormControl,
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
} from "@/components/ui/dialog2";
import { DndContext, closestCorners } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import ISection from "@/types/ISection";
import Section from "@/components/appointment_types/Section";
import StatusIndicator from "../docustreams/StatusIndicator";

interface SingleTypeProps {
  numberOfTypes: number;
  allSections: any[];
  isAdmin: boolean;
  typeId: number;
  title: string;
  additional_description: string;
  clinic_id: number;
  created_at: string;
  sections: ISection[];
  queryFn: any;
}

const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  additional_description: z.string().optional(),
  // these are technically the 'categories' but i didn't want to change them right now
  sections: z.array(z.string()).refine((value) => value.some((item) => item), {
    message: "You have to select at least one section.",
  }),
});

export default function SingleType(props: SingleTypeProps) {
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedSections, setSelectedSections] = useState<ISection[]>(
    props.sections || []
  );
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);

  const sortedSelectedSections = useMemo(() => {
    return _.sortBy(selectedSections, "order").reverse();
  }, [selectedSections]);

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
      const sections = new Array();

      data.sections.forEach((section: string, index: number) => {
        const existingSection = _.find(
          selectedSections,
          (n) => n.id === parseInt(section)
        );

        if (existingSection) {
          const order = existingSection.order ? existingSection.order : index;

          sections.push({
            id: existingSection.id,
            order,
          });
        } else {
          sections.push({
            id: parseInt(section),
            order: 0,
          });
        }
      });

      const type = {
        title: data.title!,
        additional_description: data.additional_description!,
        sections,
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
        .then(async () => {
          const data = await queryClient.ensureQueryData({
            queryKey: ["appointment_types"],
            queryFn: async () => props.queryFn(),
          });
          const updatedType = _.find(
            data.appointment_types,
            (n) => n.id === props.typeId
          );
          const updatedSections = updatedType.appointment_type_sections.map(
            (section: any) => {
              return {
                id: section.section_id,
                title: section.section.title,
                order: section.section.order,
                fields: section.section.fields.map((field: any) => {
                  return {
                    field_id: field.id,
                    title: field.title,
                    species: field.species_names,
                  };
                }),
              };
            }
          );

          setSelectedSections(updatedSections);

          setOpen(false);

          toast({
            title: "Appointment Type edited successfully!",
            description: `The appointment type ${props.title} has been successfully modified!.`,
          });
        });
    },
  });

  const handleDelete = () => {
    if (props.numberOfTypes === 1) {
      toast({
        title: "You can't delete the last appointment type!",
        description: "You need at least one appointment type in your clinic.",
      });
      return;
    }
    deleteType.mutate();
  };

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      title: props.title,
      additional_description: props.additional_description,
      sections: props.sections.map((section: ISection) =>
        section.id.toString()
      ),
    },
  });

  function onSubmit(data: z.infer<typeof FormSchema>) {
    editType.mutate(data);
  }

  async function handleAutoSave(newSections: any) {
    setStatus("loading");
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
    }

    timeoutIdRef.current = setTimeout(async () => {
      await editAppointmentType(cookies.kreative_id_key, props.typeId, {
        sections: newSections.map((section: any, index: number) => {
          return {
            id: section.id,
            order: index,
          };
        }),
      });

      await queryClient.invalidateQueries({
        queryKey: ["appointment_types"],
      });

      setStatus("success");

      setTimeout(() => {
        setStatus("idle");
      }, 1200);
    }, 2000);
  }

  async function handleDragEnd(event: any) {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = selectedSections.findIndex(
        (section) => section.id === active.id
      );
      const newIndex = selectedSections.findIndex(
        (section) => section.id === over.id
      );

      const newSections = [...selectedSections];
      newSections.splice(oldIndex, 1);
      newSections.splice(newIndex, 0, selectedSections[oldIndex]);

      setSelectedSections(newSections);
      await handleAutoSave(newSections);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="rounded-xl bg-white border border-neutrals-4 w-full pt-6 pb-12 px-10">
        <DndContext
          onDragEnd={handleDragEnd}
          collisionDetection={closestCorners}
        >
          <div className="flex items-center justify-between space-x-1">
            <StatusIndicator status={status} includeArrow={false} />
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
          </div>
          <h2 className="text-2xl text-center font-bold tracking-tight">
            {props.title}
          </h2>
          <div className="space-y-2 mt-8">
            <SortableContext
              items={sortedSelectedSections}
              strategy={verticalListSortingStrategy}
            >
              {sortedSelectedSections.map((section: ISection) => (
                <Section key={section.id} section={section} />
              ))}
            </SortableContext>
          </div>
        </DndContext>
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
                  <AutosizeTextarea
                    placeholder="Appointment Type description"
                    {...field}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="sections"
              render={() => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-base">Sections</FormLabel>
                  </div>
                  {props.allSections.map((section: any) => (
                    <FormField
                      key={section.id}
                      control={form.control}
                      name={`sections`}
                      render={({ field }) => {
                        return (
                          <FormItem
                            key={section.id}
                            className="flex flex-row items-start space-x-3 space-y-0"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(
                                  section.id.toString()
                                )}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([
                                        ...field.value,
                                        section.id.toString(),
                                      ])
                                    : field.onChange(
                                        field.value?.filter(
                                          (value) =>
                                            value !== section.id.toString()
                                        )
                                      );
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">
                              {section.title}
                            </FormLabel>
                          </FormItem>
                        );
                      }}
                    />
                  ))}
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
