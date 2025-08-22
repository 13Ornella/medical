"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Plus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import AppointmentForm from "@/components/appointments/appointment-form";
import { AppointmentList } from "@/components/appointments/appointment-list";
import { AppointmentCalendarView } from "@/components/appointments/appointment-calendar-view";
import { cn } from "@/lib/utils";
import { AppointmentService } from "@/services/appointment.service";
// Supprimez l'import du type AppointmentStatus séparé
import { Appointment } from "@/types/appointment";

export default function AppointmentsPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState("list");
  const [date, setDate] = useState<Date>(new Date());
  const [searchQuery, setSearchQuery] = useState("");
  // Utilisez le type string pour éviter les conflits
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);

  const fetchAppointments = async () => {
    try {
      setIsLoading(true);
      const response = await AppointmentService.getAppointments({
        // Cast en tant que string ou utilisez une vérification de type
        status: statusFilter !== "all" ? statusFilter as any : undefined,
        startDate: format(date, 'yyyy-MM-dd'),
      });
      setAppointments(response.data);
    } catch (error) {
      console.error("Erreur fetching appointments:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [date, statusFilter, searchQuery]);

  const handleCreateAppointment = () => {
    setSelectedAppointment(null);
    setIsCreateModalOpen(true);
  };

  const handleEditAppointment = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setIsEditModalOpen(true);
  };

  const handleAppointmentCreated = () => {
    setIsCreateModalOpen(false);
    fetchAppointments();
  };

  const handleAppointmentUpdated = () => {
    setIsEditModalOpen(false);
    setSelectedAppointment(null);
    fetchAppointments();
  };

  return (
    <div className="flex-1 space-y-4 p-4 pt-6 md:p-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight">Rendez-vous</h2>

        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleCreateAppointment}>
              <Plus className="mr-2 h-4 w-4" />
              Nouveau rendez-vous
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Créer nouveau rendez-vous</DialogTitle>
              <DialogDescription>
                Planifier un nouveau rendez-vous pour un patient.
              </DialogDescription>
            </DialogHeader>
            <AppointmentForm
              onSuccess={handleAppointmentCreated}
              onCancel={() => setIsCreateModalOpen(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className={cn("mt-6", isLoading && "opacity-50")}>
        {view === "list" ? (
          <AppointmentList
            appointments={appointments}
            isLoading={isLoading}
            onAppointmentEdit={handleEditAppointment}
          />
        ) : (
          <AppointmentCalendarView
            appointments={appointments}
            date={date}
            setDate={setDate}
            isLoading={isLoading}
            onAppointmentEdit={handleEditAppointment}
          />
        )}
      </div>

      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Modifier rendez-vous</DialogTitle>
            <DialogDescription>Mettre à jour les détails du rendez-vous.</DialogDescription>
          </DialogHeader>
          {selectedAppointment && (
            <AppointmentForm
              appointment={selectedAppointment}
              onSuccess={handleAppointmentUpdated}
              onCancel={() => setIsEditModalOpen(false)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}