import React, { useState } from 'react';
import { 
  Truck, 
  CheckSquare, 
  MapPin, 
  Camera, 
  Scale, 
  Clock, 
  CheckCircle2, 
  Navigation, 
  ArrowRight, 
  LogOut, 
  ShieldCheck,
  Boxes
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FieldTask } from '../../types';
import { TaskCard, MetricCard, EvidenceCard } from '../common/Cards';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { FormField, ImageUpload } from '../common/FormControls';
import { BottomSheet, EmptyState } from '../common/UIOverlays';
import { InteractiveMap } from '../common/InteractiveMap';

export const WorkerViews: React.FC<{ activeTab: string; setActiveTab: (tab: string) => void }> = ({
  activeTab,
  setActiveTab,
}) => {
  const { currentUser, tasks, updateTaskStatus, logout, cases } = useApp();

  const [selectedTask, setSelectedTask] = useState<FieldTask | null>(null);

  // Task Completion Action State
  const [afterPhoto, setAfterPhoto] = useState('');
  const [measuredKg, setMeasuredKg] = useState<number>(380);
  const [isUpdating, setIsUpdating] = useState(false);

  const myTasks = tasks.filter((t) => t.workerId === currentUser.id || t.workerName === currentUser.name);
  const pendingTasks = myTasks.filter((t) => t.status !== 'completed');
  const completedTasks = myTasks.filter((t) => t.status === 'completed');

  const handleCompleteTask = () => {
    if (!selectedTask || !afterPhoto) return;

    setIsUpdating(true);
    setTimeout(() => {
      updateTaskStatus(selectedTask.id, 'completed', { after: afterPhoto }, Number(measuredKg));
      setIsUpdating(false);
      setSelectedTask(null);
      setAfterPhoto('');
    }, 700);
  };

  // DASHBOARD TAB
  if (activeTab === 'dashboard') {
    return (
      <div className="p-4 space-y-4 max-w-lg mx-auto pb-20">
        {/* Worker Header Card */}
        <div className="bg-[#248F82] text-white p-4 rounded-3xl shadow-md">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-12 h-12 rounded-2xl object-cover border-2 border-teal-200"
              />
              <div>
                <span className="text-[10px] text-teal-100 uppercase font-semibold tracking-wider">
                  Sanitation Crew #4
                </span>
                <h2 className="text-base font-bold text-white">{currentUser.name}</h2>
                <p className="text-[11px] text-teal-100">Vehicle: KA-01-GA-4402 (Tipper Truck)</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-teal-900/60 text-teal-200 text-xs font-semibold border border-teal-700">
              ON DUTY
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-teal-900/40 p-2.5 rounded-2xl border border-teal-600/30 text-center">
            <div>
              <span className="text-xl font-extrabold text-white">{pendingTasks.length}</span>
              <p className="text-[10px] text-teal-100 uppercase">Assigned Tasks</p>
            </div>
            <div>
              <span className="text-xl font-extrabold text-teal-200">{currentUser.impactKg} kg</span>
              <p className="text-[10px] text-teal-100 uppercase">Collected Today</p>
            </div>
          </div>
        </div>

        {/* Route Map Preview */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider">Assigned Task Navigation</h3>
            <span className="text-[11px] text-[#248F82] font-semibold">Indiranagar Sector 2</span>
          </div>
          <InteractiveMap cases={cases} height="h-52" />
        </div>

        {/* Urgent Task Queue */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider">
              Pending Clearance Queue ({pendingTasks.length})
            </h3>
            <button onClick={() => setActiveTab('tasks')} className="text-xs text-[#248F82] font-semibold hover:underline">
              View All Tasks
            </button>
          </div>

          {pendingTasks.length === 0 ? (
            <EmptyState
              title="All Tasks Cleared!"
              description="No pending field clearance tasks in your ward queue."
            />
          ) : (
            <div className="space-y-3">
              {pendingTasks.map((t) => (
                <TaskCard key={t.id} task={t} onClick={() => setSelectedTask(t)} />
              ))}
            </div>
          )}
        </div>

        {/* Task Bottom Sheet */}
        <BottomSheet
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          title={`Task Execution #${selectedTask?.id}`}
          subtitle={selectedTask?.title}
        >
          {selectedTask && (
            <div className="space-y-4">
              <div className="bg-[#F6F8F6] p-3 rounded-2xl border border-gray-200 text-xs space-y-1">
                <p><strong>Address:</strong> {selectedTask.location.address}</p>
                <p><strong>Category:</strong> <span className="uppercase text-[#248F82] font-bold">{selectedTask.category}</span></p>
                <p><strong>Status:</strong> <span className="uppercase font-bold text-amber-700">{selectedTask.status}</span></p>
              </div>

              {/* Step 1: En Route */}
              {selectedTask.status === 'pending' && (
                <PrimaryButton
                  fullWidth
                  variant="secondary"
                  onClick={() => {
                    updateTaskStatus(selectedTask.id, 'in_route');
                    setSelectedTask({ ...selectedTask, status: 'in_route' });
                  }}
                  icon={<Navigation className="w-4 h-4" />}
                >
                  Mark En Route (GPS Tracker On)
                </PrimaryButton>
              )}

              {/* Step 2: Arrived / In Progress */}
              {selectedTask.status === 'in_route' && (
                <PrimaryButton
                  fullWidth
                  variant="primary"
                  onClick={() => {
                    updateTaskStatus(selectedTask.id, 'in_progress');
                    setSelectedTask({ ...selectedTask, status: 'in_progress' });
                  }}
                  icon={<Truck className="w-4 h-4" />}
                >
                  Arrived On Site (Start Clearance)
                </PrimaryButton>
              )}

              {/* Step 3: Complete Clearance */}
              {selectedTask.status === 'in_progress' && (
                <div className="space-y-3 bg-white p-3 rounded-2xl border border-gray-200 shadow-2xs">
                  <h4 className="text-xs font-bold text-[#17211D] uppercase">Log Clearance & Generate Batch</h4>

                  <ImageUpload
                    label="After-Clearance Photo Evidence"
                    value={afterPhoto}
                    onChange={setAfterPhoto}
                    helperText="Required to prove clean pavement / bin empty state"
                  />

                  <FormField
                    label="Measured Batch Weight (kg)"
                    type="number"
                    value={measuredKg}
                    onChange={(e) => setMeasuredKg(Number(e.target.value))}
                  />

                  <PrimaryButton
                    fullWidth
                    onClick={handleCompleteTask}
                    isLoading={isUpdating}
                    disabled={!afterPhoto}
                    icon={<Boxes className="w-4 h-4" />}
                  >
                    Complete Task & Dispatch Batch
                  </PrimaryButton>
                </div>
              )}
            </div>
          )}
        </BottomSheet>
      </div>
    );
  }

  // TASKS TAB
  if (activeTab === 'tasks') {
    return (
      <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#17211D]">My Field Clearance Tasks</h2>
          <p className="text-xs text-[#66736C]">Manage and log site clearance for Ward 14</p>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider">
            Active / In Progress ({pendingTasks.length})
          </h3>
          {pendingTasks.length === 0 ? (
            <p className="text-xs text-gray-500 italic">No active tasks pending.</p>
          ) : (
            pendingTasks.map((t) => <TaskCard key={t.id} task={t} onClick={() => setSelectedTask(t)} />)
          )}

          <h3 className="text-xs font-bold text-[#17211D] uppercase tracking-wider pt-4">
            Completed Shifts ({completedTasks.length})
          </h3>
          {completedTasks.map((t) => (
            <div key={t.id} className="bg-white p-3 rounded-2xl border border-gray-200 text-xs space-y-1">
              <div className="flex justify-between font-bold text-[#17211D]">
                <span>{t.title}</span>
                <span className="text-[#2E8B57]">COMPLETED</span>
              </div>
              <p className="text-gray-500">{t.location.address}</p>
              <p className="text-gray-600 font-mono text-[11px]">Collected: {t.collectedKg} kg • Batch: {t.wasteBatchId}</p>
            </div>
          ))}
        </div>

        {/* Reuse task bottomsheet */}
        <BottomSheet
          isOpen={!!selectedTask}
          onClose={() => setSelectedTask(null)}
          title={`Task Execution #${selectedTask?.id}`}
          subtitle={selectedTask?.title}
        >
          {selectedTask && (
            <div className="space-y-4">
              <div className="bg-[#F6F8F6] p-3 rounded-2xl border border-gray-200 text-xs space-y-1">
                <p><strong>Address:</strong> {selectedTask.location.address}</p>
                <p><strong>Category:</strong> <span className="uppercase text-[#248F82] font-bold">{selectedTask.category}</span></p>
                <p><strong>Status:</strong> <span className="uppercase font-bold text-amber-700">{selectedTask.status}</span></p>
              </div>

              {selectedTask.status !== 'completed' && (
                <div className="space-y-3 bg-white p-3 rounded-2xl border border-gray-200">
                  <ImageUpload
                    label="Upload After Photo"
                    value={afterPhoto}
                    onChange={setAfterPhoto}
                  />

                  <FormField
                    label="Measured Batch Weight (kg)"
                    type="number"
                    value={measuredKg}
                    onChange={(e) => setMeasuredKg(Number(e.target.value))}
                  />

                  <PrimaryButton
                    fullWidth
                    onClick={handleCompleteTask}
                    isLoading={isUpdating}
                    disabled={!afterPhoto}
                  >
                    Dispatch Batch to Processing
                  </PrimaryButton>
                </div>
              )}
            </div>
          )}
        </BottomSheet>
      </div>
    );
  }

  // PROFILE TAB
  return (
    <div className="p-4 max-w-lg mx-auto pb-20 space-y-4">
      <div className="bg-white p-4 rounded-3xl border border-gray-200/80 shadow-xs flex items-center gap-3">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="w-16 h-16 rounded-2xl object-cover border-2 border-[#248F82]"
        />
        <div>
          <h2 className="text-base font-bold text-[#17211D]">{currentUser.name}</h2>
          <p className="text-xs text-[#66736C]">Senior Field Sanitation Officer</p>
          <span className="inline-block text-[10px] bg-teal-50 text-[#248F82] px-2 py-0.5 rounded-full font-semibold border border-teal-200 mt-1">
            Ward 14 • Indiranagar Sector
          </span>
        </div>
      </div>

      <PrimaryButton variant="outline" fullWidth onClick={logout} icon={<LogOut className="w-4 h-4" />}>
        Sign Out of Field Worker Account
      </PrimaryButton>
    </div>
  );
};
