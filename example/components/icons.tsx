import React from 'react';
import {
    Folder as FolderLucide,
    File as FileLucide,
    UploadCloud,
    Download,
    Save,
    FilePlus,
    Trash2,
    Sparkles,
    FilePenLine,
    Sun,
    Moon,
    Settings,
    Beaker,
    Lightbulb,
    ChevronDown,
    MessageSquareQuote,
    BotMessageSquare,
    X,
    ClipboardCheck,
    HelpCircle,
    Github,
    Mic,
    StopCircle,
    Volume2,
    VolumeX,
    FileAudio,
    SquareEqual,
    Undo2
} from 'lucide-react';

const defaultIconProps = {
    strokeWidth: 2,
};

// Logo personalizzato
import { BrainCircuit } from "lucide-react";

export const LogoIcon = ({ className }: { className?: string }) => (
  <div
    className={`relative inline-flex flex-col items-center justify-center w-[100px] h-[100px] rounded-lg overflow-hidden font-sans font-bold tracking-tight text-[18px] ${className}`}
  >
    {/* Background dinamico */}
    <div className="absolute inset-0 bg-[#1c1917] dark:bg-[#84cc16]" />

    {/* Contenuto centrale */}
    <div className="relative z-10 flex flex-col items-center justify-center h-full w-full space-y-1">

      {/* Icona al centro */}
      <BrainCircuit className="w-6 h-6 text-[#65a30d] dark:text-white" />

      {/* Scritta UPZAI */}
      <span className="text-[#fafaf9] dark:text-[#1c1917] text-xl leading-tight">
        UPZ<span className="text-[#65a30d] dark:text-white">AI</span>
      </span>

      {/* Versione */}
      <span className="text-[12px] text-[#fafaf9] dark:text-[#1c1917] opacity-80">
        v0.4
      </span>
    </div>
  </div>
);


// Wrapper per le icone di Lucide
export const FolderIcon = (props: React.ComponentProps<typeof FolderLucide>) => (
    <FolderLucide {...defaultIconProps} className="h-5 w-5 mr-2 inline-block text-accent dark:text-dark-accent" {...props} />
);

export const FileIcon = ({ className, ...props }: React.ComponentProps<typeof FileLucide>) => (
    <FileLucide {...defaultIconProps} className={className || "h-5 w-5 mr-2 inline-block text-secondary-text dark:text-dark-secondary-text"} {...props} />
);

export const UploadIcon = ({ className, ...props }: React.ComponentProps<typeof UploadCloud>) => (
    <UploadCloud {...defaultIconProps} className={className || "w-12 h-12 mb-4 text-secondary-text"} {...props} />
);

export const DownloadIcon = (props: React.ComponentProps<typeof Download>) => (
    <Download {...defaultIconProps} className="w-5 h-5 mr-2" {...props} />
);

export const SaveIcon = (props: React.ComponentProps<typeof Save>) => (
    <Save {...defaultIconProps} className="w-4 h-4 mr-2" {...props} />
);

export const AddIcon = (props: React.ComponentProps<typeof FilePlus>) => (
    <FilePlus {...defaultIconProps} className="w-4 h-4" {...props} />
);

export const DeleteIcon = (props: React.ComponentProps<typeof Trash2>) => (
    <Trash2 {...defaultIconProps} className="w-4 h-4" {...props} />
);

export const SparklesIcon = ({ className, ...props }: React.ComponentProps<typeof Sparkles>) => (
    <Sparkles {...defaultIconProps} className={className || "w-4 h-4"} {...props} />
);

export const EditIcon = ({ className, ...props }: React.ComponentProps<typeof FilePenLine>) => (
    <FilePenLine {...defaultIconProps} className={className || "w-6 h-6"} {...props} />
);

export const SunIcon = (props: React.ComponentProps<typeof Sun>) => (
    <Sun {...defaultIconProps} className="w-6 h-6" {...props} />
);

export const MoonIcon = (props: React.ComponentProps<typeof Moon>) => (
    <Moon {...defaultIconProps} className="w-6 h-6" {...props} />
);

export const SettingsIcon = (props: React.ComponentProps<typeof Settings>) => (
    <Settings {...defaultIconProps} className="w-6 h-6" {...props} />
);

export const TestTubeIcon = ({ className, ...props }: React.ComponentProps<typeof Beaker>) => (
    <Beaker {...defaultIconProps} className={className || "w-4 h-4"} {...props} />
);

export const LightBulbIcon = ({ className, ...props }: React.ComponentProps<typeof Lightbulb>) => (
  <Lightbulb {...defaultIconProps} className={className || "w-4 h-4"} {...props} />
);

export const ChevronDownIcon = (props: React.ComponentProps<typeof ChevronDown>) => (
    <ChevronDown {...defaultIconProps} className="h-5 w-5" {...props} />
);

export const DocstringIcon = ({ className, ...props }: React.ComponentProps<typeof MessageSquareQuote>) => (
    <MessageSquareQuote {...defaultIconProps} className={className || "w-4 h-4"} {...props} />
);

export const ChatIcon = ({ className, ...props }: React.ComponentProps<typeof BotMessageSquare>) => (
    <BotMessageSquare {...defaultIconProps} className={className || "w-6 h-6"} {...props} />
);

export const CloseIcon = ({ className, ...props }: React.ComponentProps<typeof X>) => (
    <X {...defaultIconProps} className={className || "w-4 h-4"} {...props} />
);

export const ReviewIcon = ({ className, ...props }: React.ComponentProps<typeof ClipboardCheck>) => (
    <ClipboardCheck {...defaultIconProps} className={className || "w-4 h-4"} {...props} />
);

export const QuestionMarkIcon = (props: React.ComponentProps<typeof HelpCircle>) => (
    <HelpCircle {...defaultIconProps} className="w-6 h-6" {...props} />
);

export const GitHubIcon = ({ className, ...props }: React.ComponentProps<typeof Github>) => (
    <Github {...defaultIconProps} className={className || "w-5 h-5"} {...props} />
);

export const MicrophoneIcon = ({ className, isActive, ...props }: React.ComponentProps<typeof Mic> & { isActive?: boolean }) => (
    <Mic {...defaultIconProps} className={className} {...props} />
);

export const StopIcon = ({ className, ...props }: React.ComponentProps<typeof StopCircle>) => (
    <StopCircle {...defaultIconProps} className={className} {...props} />
);

export const VolumeUpIcon = ({ className, ...props }: React.ComponentProps<typeof Volume2>) => (
    <Volume2 {...defaultIconProps} className={className} {...props} />
);

export const VolumeOffIcon = ({ className, ...props }: React.ComponentProps<typeof VolumeX>) => (
    <VolumeX {...defaultIconProps} className={className} {...props} />
);

export const AudioFileIcon = ({ className, ...props }: React.ComponentProps<typeof FileAudio>) => (
    <FileAudio {...defaultIconProps} className={className} {...props} />
);

export const WaveformIcon = ({ className, ...props }: React.ComponentProps<typeof SquareEqual>) => (
    <SquareEqual {...defaultIconProps} className={className} {...props} />
);

export const UndoIcon = (props: React.ComponentProps<typeof Undo2>) => (
    <Undo2 {...defaultIconProps} className="w-4 h-4 mr-1" {...props} />
);