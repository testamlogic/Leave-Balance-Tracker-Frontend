"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { Calendar as CalendarIcon, CheckCircle, CircleHelp, Info, Sparkles, ArrowRight } from "lucide-react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { LeaveAPI } from "@/lib/endpoints/leave";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const applyLeaveSchema = z.object({
    leaveType: z.string().min(1, "Please select a leave type."),
    startDate: z.date().pipe(z.date().refine((date) => date instanceof Date, {
        message: "A start date is required.",
    })),
    endDate: z.date().pipe(z.date().refine((date) => date instanceof Date, {
        message: "An end date is required.",
    })),
    reason: z.string().min(10, "Reason must be at least 10 characters long.").max(500, "Reason must be 500 characters or less."),
}).refine((data) => data.endDate >= data.startDate, {
    message: "End date cannot be before start date.",
    path: ["endDate"],
});

interface LeaveType {
    _id: string;
    name: string;
    totalDays: number;
}

interface LeaveBalance {
    leaveType: {
        _id: string;
        name: string;
    };
    remainingDays: number;
}

export default function ApplyLeavePage() {
    const router = useRouter();
    const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
    const [balances, setBalances] = useState<LeaveBalance[]>([]);

    const form = useForm<z.infer<typeof applyLeaveSchema>>({
        resolver: zodResolver(applyLeaveSchema),
        defaultValues: {
            reason: "",
        },
    });

    const selectedLeaveType = form.watch("leaveType");
    const [startDate, endDate] = form.watch(["startDate", "endDate"]);
    const reason = form.watch("reason");

    // Calculate days between selected dates
    const calculateDays = () => {
        if (startDate && endDate) {
            const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
            return diffDays;
        }
        return 0;
    };

    const requestedDays = calculateDays();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [types, bals] = await Promise.all([
                    LeaveAPI.getAllLeaveTypes(),
                    LeaveAPI.getMyLeaveBalances(),
                ]);
                setLeaveTypes(types);
                setBalances(bals);
            } catch (error) {
                toast.error("Failed to load page data. Please try again.");
            }
        };
        fetchData();
    }, []);

    async function onSubmit(values: z.infer<typeof applyLeaveSchema>) {
        try {
            await LeaveAPI.applyForLeave({
                leaveType: values.leaveType,
                startDate: values.startDate.toISOString(),
                endDate: values.endDate.toISOString(),
                reason: values.reason,
            });
            toast.success("Leave request submitted successfully!");
            router.push("/leave-requests");
        } catch (err: any) {
            toast.error(err.message || "Failed to submit leave request");
        }
    }

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 20 },
        visible: {
            opacity: 1,
            y: 0,
            transition: {
                type: "spring",
                stiffness: 100
            }
        }
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-background via-background to-primary/5 p-4 md:p-8">
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="max-w-6xl mx-auto"
            >
                {/* Header */}
                <motion.div variants={itemVariants} className="mb-8">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-xl bg-primary/10 backdrop-blur-sm">
                            <Sparkles className="w-6 h-6 text-primary" />
                        </div>
                        <h1 className="text-4xl font-bold bg-linear-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                            Request Time Off
                        </h1>
                    </div>
                    <p className="text-muted-foreground ml-14">
                        Submit your leave request and we'll process it right away
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Main Form */}
                    <motion.div
                        variants={itemVariants}
                        className="md:col-span-2"
                    >
                        <Card className="border-2 shadow-xl overflow-hidden backdrop-blur-sm bg-card/50">
                            <div className="absolute inset-0 bg-linear-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
                            <CardContent className="p-8 relative">
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                                        {/* Leave Type */}
                                        <FormField
                                            control={form.control}
                                            name="leaveType"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-base font-semibold flex items-center gap-2">
                                                        Leave Type
                                                        <span className="text-xs font-normal text-muted-foreground">(Required)</span>
                                                    </FormLabel>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl>
                                                            <SelectTrigger className="h-12 w-full border-2 hover:border-primary/50 transition-colors">
                                                                <SelectValue placeholder="Choose your leave type" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            {leaveTypes.map((lt) => (
                                                                <SelectItem key={lt._id} value={lt._id} className="py-3">
                                                                    <div className="flex items-center justify-between w-full">
                                                                        <span className="font-medium">{lt.name}</span>
                                                                        <span className="text-xs text-muted-foreground ml-4">
                                                                            {lt.totalDays} days total
                                                                        </span>
                                                                    </div>
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />

                                        {/* Date Range */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name="startDate"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-col">
                                                        <FormLabel className="text-base font-semibold">Start Date</FormLabel>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <FormControl>
                                                                    <Button
                                                                        variant={"outline"}
                                                                        className={cn(
                                                                            "h-12 w-full border-2 hover:border-primary/50 transition-all pl-4 text-left font-normal group",
                                                                            !field.value && "text-muted-foreground"
                                                                        )}
                                                                    >
                                                                        <CalendarIcon className="mr-3 h-5 w-5 opacity-50 group-hover:opacity-100 transition-opacity" />
                                                                        {field.value ? (
                                                                            format(field.value, "LLL dd, y")
                                                                        ) : (
                                                                            <span>Pick a date</span>
                                                                        )}
                                                                    </Button>
                                                                </FormControl>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0 border-2" align="start">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={field.value}
                                                                    onSelect={field.onChange}
                                                                    disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name="endDate"
                                                render={({ field }) => (
                                                    <FormItem className="flex flex-col">
                                                        <FormLabel className="text-base font-semibold">End Date</FormLabel>
                                                        <Popover>
                                                            <PopoverTrigger asChild>
                                                                <FormControl>
                                                                    <Button
                                                                        variant={"outline"}
                                                                        className={cn(
                                                                            "h-12 w-full border-2 hover:border-primary/50 transition-all pl-4 text-left font-normal group",
                                                                            !field.value && "text-muted-foreground"
                                                                        )}
                                                                    >
                                                                        <CalendarIcon className="mr-3 h-5 w-5 opacity-50 group-hover:opacity-100 transition-opacity" />
                                                                        {field.value ? (
                                                                            format(field.value, "LLL dd, y")
                                                                        ) : (
                                                                            <span>Pick a date</span>
                                                                        )}
                                                                    </Button>
                                                                </FormControl>
                                                            </PopoverTrigger>
                                                            <PopoverContent className="w-auto p-0 border-2" align="start">
                                                                <Calendar
                                                                    mode="single"
                                                                    selected={field.value}
                                                                    onSelect={field.onChange}
                                                                    disabled={(date) => date < (startDate || new Date(new Date().setHours(0, 0, 0, 0)))}
                                                                    initialFocus
                                                                />
                                                            </PopoverContent>
                                                        </Popover>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                                    <AnimatePresence>
                                                        {requestedDays > 0 && (
                                                            <motion.div
                                                                initial={{ opacity: 0, height: 0 }}
                                                                animate={{ opacity: 1, height: "auto" }}
                                                                exit={{ opacity: 0, height: 0 }}
                                                                className="flex items-center gap-2 mt-2 p-3 rounded-lg bg-primary/10 border border-primary/20"
                                                            >
                                                                <Info className="w-4 h-4 text-primary" />
                                                                <span className="text-sm font-medium">
                                                                    You're requesting <span className="text-primary">{requestedDays} day{requestedDays !== 1 ? 's' : ''}</span> of leave
                                                                </span>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>


                                        {/* Reason */}
                                        <FormField
                                            control={form.control}
                                            name="reason"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="text-base font-semibold flex items-center gap-2">
                                                        Reason for Leave
                                                        <span className="text-xs font-normal text-muted-foreground">(Min 10 characters)</span>
                                                    </FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                            placeholder="Tell us why you need this time off..."
                                                            className="min-h-[120px] border-2 hover:border-primary/50 focus:border-primary transition-colors resize-none"
                                                            {...field}
                                                        />
                                                    </FormControl>
                                                    <div className="flex justify-between items-center">
                                                        <FormMessage />
                                                        <span className={cn(
                                                            "text-xs transition-colors",
                                                            reason?.length < 10 ? "text-muted-foreground" : "text-primary"
                                                        )}>
                                                            {reason?.length || 0}/500
                                                        </span>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />

                                        {/* Submit Button */}
                                        <Button
                                            type="submit"
                                            className="w-full h-12 text-base font-semibold shadow-lg hover:shadow-xl transition-all relative overflow-hidden group"
                                            disabled={form.formState.isSubmitting}
                                        >
                                            <span className="relative z-10 flex items-center justify-center gap-2">
                                                {form.formState.isSubmitting ? (
                                                    <>
                                                        <motion.div
                                                            animate={{ rotate: 360 }}
                                                            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                                        >
                                                            <CircleHelp className="w-5 h-5" />
                                                        </motion.div>
                                                        Submitting Request...
                                                    </>
                                                ) : (
                                                    <>
                                                        Submit Leave Request
                                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                    </>
                                                )}
                                            </span>
                                            <div className="absolute inset-0 bg-linear-to-r from-primary/0 via-primary/50 to-primary/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                                        </Button>
                                    </form>
                                </Form>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Sidebar - Leave Balances */}
                    <motion.div
                        variants={itemVariants}
                        className="space-y-6"
                    >
                        <Card className="border-2 shadow-xl overflow-hidden backdrop-blur-sm bg-card/50 sticky top-8">
                            <div className="absolute inset-0 bg-linear-to-br from-primary/10 via-transparent to-transparent pointer-events-none" />
                            <CardHeader className="relative pb-4">
                                <CardTitle className="flex items-center gap-2 text-xl">
                                    <div className="p-2 rounded-lg bg-primary/10">
                                        <Info className="w-5 h-5 text-primary" />
                                    </div>
                                    Your Leave Balance
                                </CardTitle>
                                <p className="text-sm text-muted-foreground mt-2">
                                    Available days for each leave type
                                </p>
                            </CardHeader>
                            <CardContent className="space-y-3 relative">
                                {balances.length > 0 ? (
                                    balances.map((bal, index) => (
                                        <motion.div
                                            key={bal.leaveType._id}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: index * 0.1 }}
                                            className={cn(
                                                "relative overflow-hidden rounded-xl p-4 transition-all duration-300 border-2",
                                                selectedLeaveType === bal.leaveType._id
                                                    ? "bg-primary/10 border-primary shadow-lg scale-105"
                                                    : "bg-background border-border hover:border-primary/30 hover:shadow-md"
                                            )}
                                        >
                                            {selectedLeaveType === bal.leaveType._id && (
                                                <motion.div
                                                    layoutId="selectedIndicator"
                                                    className="absolute top-2 right-2"
                                                    initial={{ scale: 0 }}
                                                    animate={{ scale: 1 }}
                                                >
                                                    <CheckCircle className="w-5 h-5 text-primary" />
                                                </motion.div>
                                            )}
                                            <div className="flex justify-between items-center">
                                                <div>
                                                    <p className="font-semibold text-sm mb-1">{bal.leaveType.name}</p>
                                                    <p className="text-xs text-muted-foreground">Days Available</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className={cn(
                                                        "text-3xl font-bold tabular-nums",
                                                        selectedLeaveType === bal.leaveType._id ? "text-primary" : "text-foreground"
                                                    )}>
                                                        {bal.remainingDays}
                                                    </p>
                                                </div>
                                            </div>
                                            {selectedLeaveType === bal.leaveType._id && requestedDays > 0 && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: "auto" }}
                                                    className="mt-3 pt-3 border-t border-primary/20"
                                                >
                                                    <div className="flex justify-between items-center text-sm">
                                                        <span className="text-muted-foreground">After request:</span>
                                                        <span className={cn("font-bold", bal.remainingDays - requestedDays < 0 ? "text-destructive" : "text-primary")}>
                                                            {bal.remainingDays - requestedDays} days
                                                        </span>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </motion.div>
                                    ))
                                ) : (
                                    Array.from({ length: 3 }).map((_, i) => (
                                        <Skeleton key={i} className="h-24 w-full rounded-xl" />
                                    ))
                                )}
                            </CardContent>
                        </Card>

                        {/* Help Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                        >
                            <Card className="border-2 border-dashed border-muted-foreground/30 bg-muted/20">
                                <CardContent className="p-6">
                                    <div className="flex items-start gap-3">
                                        <CircleHelp className="w-5 h-5 text-muted-foreground mt-0.5 shrink-0" />
                                        <div className="space-y-2 text-sm text-muted-foreground">
                                            <p className="font-medium text-foreground">Need help?</p>
                                            <p>Your request will be reviewed by your manager. You'll receive a notification once it's processed.</p>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
}