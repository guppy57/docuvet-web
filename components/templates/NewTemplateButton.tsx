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
import { AutosizeTextarea } from "@/components/ui/autosize-textarea";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTemplate } from "@/lib/templates";
import { useCookies } from "react-cookie";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";

interface NewTemplateButtonProps {
  invalidate: () => void;
}

// TODO eventually emoji_icon will be here
// TODO eventually clinic promotion will be here
const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }),
  additional_description: z.string().optional(),
  template: z.string().min(1, { message: "Template is required." }),
});

export default function NewTemplateButton(props: NewTemplateButtonProps) {
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      const template: any = {
        title: data.title,
        additional_description: data.additional_description,
        template: data.template,
        emoji_icon: "",
        promote_to_clinic: false,
      };

      return await createTemplate(cookies.kreative_id_key, template);
    },
    onSuccess: () => {
      queryClient
        .invalidateQueries({ queryKey: ["templates"] })
        .then(() => {
          toast({
            title: "New Template created! 🎉",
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
      template: "",
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  useEffect(() => {
    form.reset();
  }, [form, form.formState.isSubmitSuccessful]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant={"ghost"} size={"icon"} animated>
          <Plus className="w-4 h-4 text-neutrals-8" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Create a new Template</SheetTitle>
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
                    <span>Creating...</span>
                  </div>
                ) : (
                  "Create Template"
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
