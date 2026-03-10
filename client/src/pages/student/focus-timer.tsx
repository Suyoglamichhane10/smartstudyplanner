import { useState, useEffect } from "react";
import { CircularProgressbar, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";
import { Button } from "@/components/ui/button";
import { Play, Pause, Square, CheckCircle2 } from "lucide-react";
import { useCreateStudySession } from "@/hooks/use-study-sessions";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface FocusTimerProps {
  planId?: number;
  topic: string;
  durationMinutes: number;
  onComplete?: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export function FocusTimer({ planId, topic, durationMinutes, onComplete, isOpen, onClose }: FocusTimerProps) {
  const totalSeconds = durationMinutes * 60;
  const [secondsLeft, setSecondsLeft] = useState(totalSeconds);
  const [isActive, setIsActive] = useState(false);
  const [startTime, setStartTime] = useState<Date | null>(null);
  
  const [showRating, setShowRating] = useState(false);
  const createSession = useCreateStudySession();

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isActive && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((s) => s - 1);
      }, 1000);
    } else if (secondsLeft === 0 && isActive) {
      setIsActive(false);
      setShowRating(true);
    }
    return () => clearInterval(interval);
  }, [isActive, secondsLeft]);

  // Reset timer when opened with new duration
  useEffect(() => {
    if (isOpen && !isActive && !showRating) {
      setSecondsLeft(durationMinutes * 60);
    }
  }, [isOpen, durationMinutes]);

  const toggleTimer = () => {
    if (!isActive && !startTime) {
      setStartTime(new Date());
    }
    setIsActive(!isActive);
  };

  const endSessionEarly = () => {
    setIsActive(false);
    setShowRating(true);
  };

  const submitSession = (rating: number) => {
    const elapsedMinutes = Math.round((totalSeconds - secondsLeft) / 60);
    createSession.mutate({
      studentId: "placeholder", // Backend handles from auth, but schema requires string. Let API derive from session.
      studyPlanId: planId,
      startTime: startTime || new Date(),
      endTime: new Date(),
      durationMinutes: elapsedMinutes || 1,
      focusRating: rating
    }, {
      onSuccess: () => {
        setShowRating(false);
        onClose();
        if (onComplete) onComplete();
      }
    });
  };

  const percentage = Math.round(((totalSeconds - secondsLeft) / totalSeconds) * 100);
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md rounded-3xl p-8 border-border/50 bg-card/95 backdrop-blur-xl shadow-2xl">
        {!showRating ? (
          <div className="flex flex-col items-center">
            <h3 className="text-xl font-display font-bold mb-1">Focus Session</h3>
            <p className="text-muted-foreground text-sm mb-8">{topic}</p>

            <div className="w-64 h-64 mb-10 relative">
              <CircularProgressbar
                value={percentage}
                text={`${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`}
                styles={buildStyles({
                  pathColor: `hsl(var(--primary))`,
                  textColor: 'hsl(var(--foreground))',
                  trailColor: 'hsl(var(--secondary))',
                  pathTransitionDuration: 0.5,
                  textSize: '18px',
                })}
              />
            </div>

            <div className="flex items-center gap-4">
              <Button
                size="icon"
                variant={isActive ? "outline" : "default"}
                className={`w-16 h-16 rounded-full shadow-lg ${isActive ? '' : 'shadow-primary/25 hover:scale-105'} transition-all`}
                onClick={toggleTimer}
              >
                {isActive ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8 ml-1" />}
              </Button>
              
              {startTime && (
                <Button
                  size="icon"
                  variant="destructive"
                  className="w-12 h-12 rounded-full hover:scale-105 transition-all"
                  onClick={endSessionEarly}
                >
                  <Square className="w-5 h-5" />
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center text-center animate-in fade-in zoom-in duration-500">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-display font-bold mb-2">Great work!</h3>
            <p className="text-muted-foreground mb-8">
              You studied for {Math.round((totalSeconds - secondsLeft) / 60)} minutes. How was your focus?
            </p>

            <div className="flex gap-3 mb-8">
              {[1, 2, 3, 4, 5].map((rating) => (
                <button
                  key={rating}
                  onClick={() => submitSession(rating)}
                  className="w-12 h-12 rounded-full border-2 border-border flex items-center justify-center text-lg font-bold hover:border-primary hover:bg-primary/5 hover:text-primary transition-all duration-200 active:scale-95"
                >
                  {rating}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">1 = Distracted, 5 = Deep Focus</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
