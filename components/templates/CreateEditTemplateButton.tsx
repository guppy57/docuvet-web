import _ from "lodash";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet2";
import { ScrollArea } from "../ui/scroll-area";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTemplate, updateTemplate } from "@/lib/templates";
import { useCookies } from "react-cookie";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import Tiptap from "@/components/docustreams/Tiptap";
import { Checks } from "@phosphor-icons/react/dist/ssr";

interface CreateEditTemplateButtonProps {
  invalidate: () => void;
  children: React.ReactNode;
  template: {
    id: number | null;
    title: string | null;
    additional_description: string | null;
    template: string | null;
  };
}

// TODO eventually emoji_icon will be here
// TODO eventually clinic promotion will be here
const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  additional_description: z.string().optional(),
  template: z.string().min(1, { message: "Template is required." }),
});

export default function CreateEditTemplateButton(
  props: CreateEditTemplateButtonProps
) {
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    console.log("CreateEditTemplateButton component mounted");
  }, [props]);

  const { mutateAsync, isPending } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      const template: any = {
        title: data.title,
        additional_description: data.additional_description,
        template: data.template,
        emoji_icon: "",
        promote_to_clinic: false,
      };

      if (props.template.id) {
        return await updateTemplate(
          cookies.kreative_id_key,
          props.template.id,
          template
        );
      }

      return await createTemplate(cookies.kreative_id_key, template);
    },
    onSuccess: () => {
      queryClient
        .invalidateQueries({ queryKey: ["templates"] })
        .then(async () => {
          await queryClient.ensureQueryData({
            queryKey: ["templates"],
            queryFn: async () => props.invalidate(),
          });

          toast({
            title: props.template.id
              ? "Template updated! 🎉"
              : "New Template created! 🎉",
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
      title: props.template.title ? props.template.title : "",
      additional_description: props.template.additional_description || "",
      template: props.template.template || "",
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    console.log("clicked");
    mutateAsync(values);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant={"ghost"} size={"icon"} animated>
          {props.children}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <ScrollArea className="h-full overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {props.template.id ? "Edit Template" : "Create a new Template"}
            </SheetTitle>
          </SheetHeader>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-4 mt-4"
            >
              <div className="grid grid-cols-3 gap-4 ml-1 pr-10">
                <div className="col-span-1">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <div>
                          <FormLabel className="text-brand-forrest">
                            Title
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="What is this Template about?"
                              {...field}
                            />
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
                    name="additional_description"
                    render={({ field }) => (
                      <FormItem>
                        <div>
                          <FormLabel className="text-brand-forrest">
                            Description
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="What do you want to call this Template?"
                              {...field}
                            />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <FormField
                control={form.control}
                name="template"
                render={({ field }) => (
                  <FormItem>
                    <div className="mb-4 ml-0.5">
                      <Tiptap content={field.value} onChange={field.onChange} />
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <SheetFooter className="absolute bottom-5 right-5 shadow-xl">
                <Button type="submit" className="w-full text-md" size="lg">
                  {isPending ? (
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
                    "Save Template"
                  )}
                  <Checks weight="bold" className="ml-2 h-5 w-5" />
                </Button>
                <SheetClose className="hidden" id="new_user_close_btn" asChild>
                  <Button type="button" variant="secondary">
                    Close
                  </Button>
                </SheetClose>
              </SheetFooter>
            </form>
          </Form>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
