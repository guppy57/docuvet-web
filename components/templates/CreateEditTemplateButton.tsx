import _ from "lodash"; import {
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
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTemplate, updateTemplate } from "@/lib/templates";
import { useCookies } from "react-cookie";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";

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

  const { mutateAsync } = useMutation({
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
      queryClient.invalidateQueries({ queryKey: ["templates"] }).then(async () => {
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
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <div>
                    <FormLabel className="text-brand-forrest">Title</FormLabel>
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
                      <Textarea
                        placeholder="What is this template about?"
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
              name="template"
              render={({ field }) => (
                <FormItem>
                  <div className="mb-4">
                    <FormLabel className="text-brand-forrest">
                      Template Content
                    </FormLabel>
                    <AutosizeTextarea
                      placeholder="Create your template here..."
                      {...field}
                    />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <SheetFooter>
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
                  "Save Template"
                )}
              </Button>
              <SheetClose className="hidden" id="new_user_close_btn" asChild>
                <Button type="button" variant="secondary">
                  Close
                </Button>
              </SheetClose>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
