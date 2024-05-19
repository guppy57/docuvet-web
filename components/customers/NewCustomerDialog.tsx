import { useState } from "react";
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
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCookies } from "react-cookie";
import { createCustomer } from "@/lib/customers";
import { motion } from "framer-motion";

interface NewCustomerDialogProps {
  children: React.ReactNode;
  parentCallback?: (customerId: number) => void;
}

const FormSchema = z.object({
  name: z.string().min(1, { message: "Name is required" }),
  email: z.string().optional(),
});

export default function NewCustomerDialog(props: NewCustomerDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [cookies] = useCookies(["kreative_id_key"]);
  const { toast } = useToast();

  const { mutateAsync } = useMutation({
    mutationFn: async (data: z.infer<typeof FormSchema>) => {
      return await createCustomer({
        name: data.name,
        email: data.email || "",
        key: cookies.kreative_id_key,
      });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] }).then(() => {
        if (props.parentCallback) props.parentCallback(data.customer.id);
        toast({
          title: "New Customer created! 🎉",
          description: "You can now select them for appointments.",
        });
        setOpen(false);
        setTimeout(() => {
          form.reset();
        }, 300);
      });
    },
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: "",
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
          <DialogTitle>Create a new customer</DialogTitle>
          <DialogClose />
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-brand-forrest">
                      Customer Name
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="E.g. Richard Branson" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-brand-forrest">
                    Email address (optional)
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Email address" {...field} />
                  </FormControl>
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
                <span>Creating...</span>
              </div>
            ) : (
              "Create new customer"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
