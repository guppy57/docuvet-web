import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
} from "@/components/ui/dialog2";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { updateDocuStream } from "@/lib/docustreams";
import IDocuStream from "@/types/IDocuStream";
import { motion } from "framer-motion";

interface EditDSButtonProps {
  children: React.ReactNode;
  docustreamId: number;
  queryKey: string[];
  parentCallback?: (docustream: IDocuStream) => void;
}

const FormSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
});

export default function EditDSButton(props: EditDSButtonProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();
  const [docustream, setDocustream] = useState<IDocuStream | null>(null);
  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      title: docustream?.title,
    },
  });

  const getDocuStreamFromCache = useCallback(async () => {
    const data: any = await queryClient.getQueryData(props.queryKey);
    // return the object that has the same docustream_id in the data array
    return data.docustreams.find(
      (docustream: IDocuStream) => docustream.id === props.docustreamId
    );
  }, [props, queryClient]);

  useEffect(() => {
    getDocuStreamFromCache().then((docustream: IDocuStream) => {
      setDocustream(docustream);
      form.reset({
        title: docustream?.title,
      });
    });
  }, [getDocuStreamFromCache, form, props.docustreamId]);

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      return await updateDocuStream({
        key: cookies.kreative_id_key,
        id: props.docustreamId,
        data: {
          title: data.title,
        },
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["docustreams"] }).then(() => {
        if (props.parentCallback) {
          props.parentCallback(data.docustream);
        }
        toast({
          title: "DocuStream has been successfully updated! 🎉",
          description: "Everyone at your clinic will see the changes.",
        });
        setOpen(false);
        setTimeout(() => {
          form.reset();
        }, 300);
      });
    },
  });

  async function onSubmit(values: z.infer<typeof FormSchema>) {
    await mutateAsync(values);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{props.children}</DialogTrigger>
      <DialogContent
        className=""
        onInteractOutside={(e) => {
          e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit this DocuStream</DialogTitle>
          <p className="text-neutrals-8 text-sm">
            Note, this will update the customer for all users across your
            clinic.
          </p>
          <DialogClose />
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
                      <Input placeholder="Title" {...field} />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter>
          <Button
            type="submit"
            className="w-full"
            onClick={form.handleSubmit(onSubmit)}
            animated
            fullWidth
          >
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
                <span>Updating...</span>
              </div>
            ) : (
              "Update DocuStream"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
