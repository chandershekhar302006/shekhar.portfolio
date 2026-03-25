/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Code2, 
  Target, 
  Mail, 
  Github, 
  Linkedin, 
  ExternalLink, 
  ChevronDown, 
  Globe, 
  Cpu, 
  Layout, 
  LogOut, 
  LogIn, 
  X, 
  Chrome, 
  Menu,
  User as UserIcon,
  Lock,
  Eye,
  EyeOff,
  FolderPlus,
  FilePlus,
  Plus,
  FileText,
  Users,
  Folder,
  File as FileIcon,
  MoreVertical,
  Trash2,
  Clock,
  Search,
  Settings,
  Bell
} from "lucide-react";
import { 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  db,
  collection,
  doc,
  setDoc,
  addDoc,
  onSnapshot,
  serverTimestamp,
  query,
  orderBy,
  deleteDoc,
  where
} from "./firebase";
import profileImg from "./profile.jpg";

// Types
interface FolderData {
  id: string;
  name: string;
  createdAt: any;
}

interface FileData {
  id: string;
  name: string;
  folderId?: string;
  size: string;
  createdAt: any;
}

interface NoteData {
  id: string;
  title: string;
  content?: string;
  createdAt: any;
}

interface TeamMemberData {
  id: string;
  name: string;
  role?: string;
  createdAt: any;
}

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
};

const stagger = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

function LoginModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err: any) {
      console.error("Login failed:", err);
      setError(err.message || "Failed to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (mode === "signup") {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        if (displayName) {
          await updateProfile(userCredential.user, { displayName });
        }
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err: any) {
      console.error("Email auth failed:", err);
      setError(err.message || "Authentication failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            <button 
              onClick={onClose}
              className="absolute top-6 right-6 p-2 hover:bg-zinc-100 rounded-full transition-colors text-zinc-400 hover:text-zinc-900"
            >
              <X size={20} />
            </button>
            
            <div className="p-8 md:p-12">
              <div className="mb-8 text-center">
                <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                  <Code2 className="text-accent" size={32} />
                </div>
                <h2 className="font-display text-3xl font-bold tracking-tight mb-2">
                  {mode === "signin" ? "Welcome Back" : "Create Account"}
                </h2>
                <p className="text-zinc-500">
                  {mode === "signin" 
                    ? "Sign in to access your dashboard and saved projects." 
                    : "Join our community of developers and start building."}
                </p>
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-4">
                {mode === "signup" && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Full Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                      <input 
                        type="text"
                        required
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="John Doe"
                        className="w-full bg-zinc-50 border border-zinc-100 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-accent transition-colors"
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input 
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="john@example.com"
                      className="w-full bg-zinc-50 border border-zinc-100 rounded-xl pl-12 pr-4 py-3 focus:outline-none focus:border-accent transition-colors"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
                    <input 
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full bg-zinc-50 border border-zinc-100 rounded-xl pl-12 pr-12 py-3 focus:outline-none focus:border-accent transition-colors"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-brand text-white py-4 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {mode === "signin" ? "Sign In" : "Create Account"}
                </button>
              </form>

              <div className="relative py-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-100"></div>
                </div>
                <div className="relative flex justify-center text-[10px] uppercase">
                  <span className="bg-white px-3 text-zinc-400 font-bold tracking-widest">Or continue with</span>
                </div>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-3 bg-white border border-zinc-200 py-3 rounded-xl font-bold hover:bg-zinc-50 transition-all text-zinc-900 disabled:opacity-50"
                >
                  <Chrome size={20} className="text-blue-500" />
                  Google Account
                </button>
                
                {error && (
                  <p className="text-red-500 text-[10px] text-center font-bold uppercase tracking-widest">{error}</p>
                )}

                <p className="text-center text-sm text-zinc-500">
                  {mode === "signin" ? "Don't have an account?" : "Already have an account?"}
                  <button 
                    onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
                    className="ml-2 text-accent font-bold hover:underline"
                  >
                    {mode === "signin" ? "Sign Up" : "Sign In"}
                  </button>
                </p>

                <p className="text-center text-[10px] text-zinc-400 leading-relaxed uppercase tracking-widest font-bold">
                  Secure 256-bit SSL Encryption
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function ActionModal({ 
  isOpen, 
  onClose, 
  title, 
  description, 
  children, 
  onConfirm, 
  confirmText = "Create",
  loading = false 
}: { 
  isOpen: boolean, 
  onClose: () => void, 
  title: string, 
  description: string, 
  children: React.ReactNode, 
  onConfirm: () => void,
  confirmText?: string,
  loading?: boolean
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="p-8">
              <div className="mb-6">
                <h3 className="text-2xl font-display font-bold mb-2">{title}</h3>
                <p className="text-zinc-500 text-sm">{description}</p>
              </div>
              
              <div className="space-y-4 mb-8">
                {children}
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={onClose}
                  className="flex-1 px-6 py-3 rounded-xl font-bold text-zinc-500 hover:bg-zinc-50 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={onConfirm}
                  disabled={loading}
                  className="flex-1 bg-brand text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  {confirmText}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Dashboard({ 
  user, 
  folders, 
  files, 
  notes, 
  teamMembers,
  onAddFolder,
  onAddFile,
  onAddNote,
  onAddMember,
  onDelete
}: { 
  user: User, 
  folders: FolderData[], 
  files: FileData[], 
  notes: NoteData[], 
  teamMembers: TeamMemberData[],
  onAddFolder: () => void,
  onAddFile: () => void,
  onAddNote: () => void,
  onAddMember: () => void,
  onDelete: (collection: string, id: string) => void
}) {
  return (
    <div className="min-h-screen bg-zinc-50 pt-24 pb-12 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-display font-bold tracking-tight mb-2">Welcome back, {user.displayName?.split(' ')[0]}</h1>
            <p className="text-zinc-500">Here's what's happening with your projects today.</p>
          </div>
          <div className="flex gap-3">
            <button className="p-3 bg-white border border-zinc-200 rounded-xl text-zinc-400 hover:text-zinc-900 transition-colors">
              <Search size={20} />
            </button>
            <button className="p-3 bg-white border border-zinc-200 rounded-xl text-zinc-400 hover:text-zinc-900 transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-accent rounded-full border-2 border-white" />
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Files Section */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-500">
                    <Folder size={20} />
                  </div>
                  <h2 className="text-xl font-bold">My Files</h2>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={onAddFolder}
                    className="flex items-center gap-2 text-sm font-bold text-zinc-500 hover:text-zinc-900 px-3 py-2 rounded-lg hover:bg-zinc-50 transition-all"
                  >
                    <FolderPlus size={18} />
                    <span>New Folder</span>
                  </button>
                  <button 
                    onClick={onAddFile}
                    className="flex items-center gap-2 text-sm font-bold bg-brand text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
                  >
                    <FilePlus size={18} />
                    <span>Add File</span>
                  </button>
                </div>
              </div>

              {folders.length === 0 && files.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-300">
                    <FileIcon size={32} />
                  </div>
                  <p className="text-zinc-400 font-medium">No files or folders yet.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {folders.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {folders.map(folder => (
                        <div key={folder.id} className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 hover:border-accent/20 transition-all cursor-pointer group">
                          <div className="flex items-center justify-between mb-3">
                            <Folder className="text-accent" size={24} />
                            <button 
                              onClick={() => onDelete("folders", folder.id)}
                              className="text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <p className="font-bold text-sm truncate">{folder.name}</p>
                          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold mt-1">
                            {folder.createdAt?.toDate().toLocaleDateString() || 'Just now'}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {files.length > 0 && (
                    <div className="border-t border-zinc-50 pt-6">
                      <table className="w-full">
                        <thead>
                          <tr className="text-left text-[10px] uppercase tracking-widest font-bold text-zinc-400">
                            <th className="pb-4">Name</th>
                            <th className="pb-4">Size</th>
                            <th className="pb-4">Date</th>
                            <th className="pb-4 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-50">
                          {files.map(file => (
                            <tr key={file.id} className="group hover:bg-zinc-50/50 transition-colors">
                              <td className="py-4">
                                <div className="flex items-center gap-3">
                                  <FileIcon size={18} className="text-zinc-400" />
                                  <span className="text-sm font-medium">{file.name}</span>
                                </div>
                              </td>
                              <td className="py-4 text-sm text-zinc-500">{file.size}</td>
                              <td className="py-4 text-sm text-zinc-500">
                                {file.createdAt?.toDate().toLocaleDateString() || 'Just now'}
                              </td>
                              <td className="py-4 text-right">
                                <button 
                                  onClick={() => onDelete("files", file.id)}
                                  className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Notes Section */}
            <section className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-500">
                    <FileText size={20} />
                  </div>
                  <h2 className="text-xl font-bold">My Notes</h2>
                </div>
                <button 
                  onClick={onAddNote}
                  className="flex items-center gap-2 text-sm font-bold bg-zinc-900 text-white px-4 py-2 rounded-lg hover:shadow-md transition-all"
                >
                  <Plus size={18} />
                  <span>New Note</span>
                </button>
              </div>

              {notes.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-300">
                    <FileText size={32} />
                  </div>
                  <p className="text-zinc-400 font-medium">No notes yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {notes.map(note => (
                    <div key={note.id} className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100 hover:border-orange-200 transition-all group relative">
                      <h3 className="font-bold mb-2 pr-8">{note.title}</h3>
                      <p className="text-sm text-zinc-500 line-clamp-2 mb-4">
                        {note.content || 'No content...'}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
                        <Clock size={12} />
                        <span>{note.createdAt?.toDate().toLocaleDateString() || 'Just now'}</span>
                      </div>
                      <button 
                        onClick={() => onDelete("notes", note.id)}
                        className="absolute top-6 right-6 p-2 text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Team Section */}
          <div className="space-y-8">
            <section className="bg-white p-8 rounded-3xl border border-zinc-100 shadow-sm">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-500">
                    <Users size={20} />
                  </div>
                  <h2 className="text-xl font-bold">Team</h2>
                </div>
                <button 
                  onClick={onAddMember}
                  className="p-2 bg-zinc-50 text-zinc-400 hover:text-zinc-900 rounded-lg transition-colors"
                >
                  <Plus size={20} />
                </button>
              </div>

              {teamMembers.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-zinc-50 rounded-full flex items-center justify-center mx-auto mb-4 text-zinc-300">
                    <Users size={32} />
                  </div>
                  <p className="text-zinc-400 font-medium">No team members yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {teamMembers.map(member => (
                    <div key={member.id} className="flex items-center justify-between p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-zinc-400 border border-zinc-100 font-bold text-xs">
                          {member.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="text-sm font-bold">{member.name}</p>
                          <p className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">{member.role || 'Member'}</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => onDelete("teamMembers", member.id)}
                        className="p-2 text-zinc-300 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              
              <button 
                onClick={onAddMember}
                className="w-full mt-6 py-4 border-2 border-dashed border-zinc-100 rounded-2xl text-zinc-400 font-bold text-sm hover:border-accent/20 hover:text-accent transition-all"
              >
                Add Team Member
              </button>
            </section>

            {/* Quick Stats */}
            <section className="bg-zinc-900 text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-accent/20 blur-3xl -z-0" />
              <h3 className="text-lg font-bold mb-6 relative z-10">Storage Usage</h3>
              <div className="space-y-4 relative z-10">
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '45%' }}
                    className="h-full bg-accent"
                  />
                </div>
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-zinc-400">
                  <span>4.5 GB Used</span>
                  <span>10 GB Total</span>
                </div>
              </div>
              <button className="w-full mt-8 py-3 bg-white text-zinc-900 rounded-xl font-bold text-sm hover:bg-zinc-100 transition-colors">
                Upgrade Plan
              </button>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [view, setView] = useState<"portfolio" | "dashboard">("portfolio");

  // Dashboard State
  const [folders, setFolders] = useState<FolderData[]>([]);
  const [files, setFiles] = useState<FileData[]>([]);
  const [notes, setNotes] = useState<NoteData[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMemberData[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  
  // Form States for Modals
  const [newFolderName, setNewFolderName] = useState("");
  const [newFileName, setNewFileName] = useState("");
  const [newFileFolder, setNewFileFolder] = useState("");
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteContent, setNewNoteContent] = useState("");
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberRole, setNewMemberRole] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: ""
  });

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setFormData(prev => ({
          ...prev,
          name: currentUser.displayName || "",
          email: currentUser.email || ""
        }));
        
        // Fetch User Data
        const userRef = doc(db, "users", currentUser.uid);
        setDoc(userRef, {
          displayName: currentUser.displayName,
          email: currentUser.email,
          updatedAt: serverTimestamp()
        }, { merge: true });

        // Real-time listeners
        const foldersQuery = query(collection(db, "users", currentUser.uid, "folders"), orderBy("createdAt", "desc"));
        const filesQuery = query(collection(db, "users", currentUser.uid, "files"), orderBy("createdAt", "desc"));
        const notesQuery = query(collection(db, "users", currentUser.uid, "notes"), orderBy("createdAt", "desc"));
        const teamQuery = query(collection(db, "users", currentUser.uid, "teamMembers"), orderBy("createdAt", "desc"));

        const unsubFolders = onSnapshot(foldersQuery, (snapshot) => {
          setFolders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FolderData)));
        });
        const unsubFiles = onSnapshot(filesQuery, (snapshot) => {
          setFiles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as FileData)));
        });
        const unsubNotes = onSnapshot(notesQuery, (snapshot) => {
          setNotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NoteData)));
        });
        const unsubTeam = onSnapshot(teamQuery, (snapshot) => {
          setTeamMembers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TeamMemberData)));
          setLoading(false);
        });

        return () => {
          unsubFolders();
          unsubFiles();
          unsubNotes();
          unsubTeam();
        };
      } else {
        setFolders([]);
        setFiles([]);
        setNotes([]);
        setTeamMembers([]);
        setLoading(false);
        setView("portfolio");
      }
    });
    return () => unsubscribeAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsMobileMenuOpen(false);
      setView("portfolio");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const handleAddFolder = async () => {
    if (!user || !newFolderName) return;
    setActionLoading(true);
    try {
      await addDoc(collection(db, "users", user.uid, "folders"), {
        name: newFolderName,
        createdAt: serverTimestamp()
      });
      setNewFolderName("");
      setIsFolderModalOpen(false);
    } catch (error) {
      console.error("Error adding folder:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddFile = async () => {
    if (!user || !newFileName) return;
    setActionLoading(true);
    try {
      await addDoc(collection(db, "users", user.uid, "files"), {
        name: newFileName,
        folderId: newFileFolder || null,
        size: `${(Math.random() * 10).toFixed(1)} MB`,
        createdAt: serverTimestamp()
      });
      setNewFileName("");
      setNewFileFolder("");
      setIsFileModalOpen(false);
    } catch (error) {
      console.error("Error adding file:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddNote = async () => {
    if (!user || !newNoteTitle) return;
    setActionLoading(true);
    try {
      await addDoc(collection(db, "users", user.uid, "notes"), {
        title: newNoteTitle,
        content: newNoteContent,
        createdAt: serverTimestamp()
      });
      setNewNoteTitle("");
      setNewNoteContent("");
      setIsNoteModalOpen(false);
    } catch (error) {
      console.error("Error adding note:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddMember = async () => {
    if (!user || !newMemberName) return;
    setActionLoading(true);
    try {
      await addDoc(collection(db, "users", user.uid, "teamMembers"), {
        name: newMemberName,
        role: newMemberRole,
        createdAt: serverTimestamp()
      });
      setNewMemberName("");
      setNewMemberRole("");
      setIsMemberModalOpen(false);
    } catch (error) {
      console.error("Error adding member:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (collectionName: string, id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, "users", user.uid, collectionName, id));
    } catch (error) {
      console.error("Error deleting document:", error);
    }
  };

  const [errors, setErrors] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "success" | "error">("idle");

  const validate = () => {
    const newErrors = { name: "", email: "", message: "" };
    let isValid = true;

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
      isValid = false;
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email";
      isValid = false;
    }
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setSubmitStatus("idle");

    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setSubmitStatus("success");
      setFormData({ name: "", email: "", message: "" });
    } catch (err) {
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass h-16 flex items-center justify-between px-6 md:px-12">
        <div className="font-display font-bold text-xl tracking-tighter">shekhar.portfolio</div>
        <div className="hidden md:flex gap-8 text-sm font-medium">
          {view === "portfolio" ? (
            <>
              <a href="#about" className="hover:text-accent transition-colors">About</a>
              <a href="#goals" className="hover:text-accent transition-colors">Goals</a>
              <a href="#contact" className="hover:text-accent transition-colors">Contact</a>
            </>
          ) : (
            <button 
              onClick={() => setView("portfolio")}
              className="hover:text-accent transition-colors"
            >
              Back to Portfolio
            </button>
          )}
          {user && view === "portfolio" && (
            <button 
              onClick={() => setView("dashboard")}
              className="text-accent font-bold"
            >
              Dashboard
            </button>
          )}
          {!user && (
            <button 
              onClick={() => setIsLoginModalOpen(true)}
              className="hover:text-accent transition-colors"
            >
              Login
            </button>
          )}
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              {view === "portfolio" && (
                <button 
                  onClick={() => setView("dashboard")}
                  className="hidden sm:block text-sm font-bold text-accent hover:opacity-80 transition-opacity"
                >
                  Dashboard
                </button>
              )}
              {user.photoURL ? (
                <img 
                  src={user.photoURL} 
                  alt="User" 
                  className="w-8 h-8 rounded-full border border-zinc-200 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-accent border border-accent/20">
                  <UserIcon size={16} />
                </div>
              )}
              <button 
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 text-zinc-600 hover:text-accent transition-colors text-sm font-medium"
              >
                <LogOut size={16} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => setIsLoginModalOpen(true)}
              className="hidden sm:flex items-center gap-2 bg-brand text-white px-4 py-2 rounded-full text-sm font-medium hover:opacity-80 transition-opacity"
            >
              <LogIn size={16} />
              Login
            </button>
          )}
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-zinc-600 hover:bg-zinc-100 rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-white pt-20 px-6 md:hidden"
          >
            <div className="flex flex-col gap-6 text-2xl font-display font-bold">
              {view === "portfolio" ? (
                <>
                  <a href="#about" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-accent transition-colors">About</a>
                  <a href="#goals" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-accent transition-colors">Goals</a>
                  <a href="#contact" onClick={() => setIsMobileMenuOpen(false)} className="hover:text-accent transition-colors">Contact</a>
                </>
              ) : (
                <button 
                  onClick={() => {
                    setView("portfolio");
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-left hover:text-accent transition-colors"
                >
                  Portfolio
                </button>
              )}
              
              {user && view === "portfolio" && (
                <button 
                  onClick={() => {
                    setView("dashboard");
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-left text-accent transition-colors"
                >
                  Dashboard
                </button>
              )}

              {!user ? (
                <button 
                  onClick={() => {
                    setIsLoginModalOpen(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="text-left hover:text-accent transition-colors"
                >
                  Login
                </button>
              ) : (
                <button 
                  onClick={handleLogout}
                  className="text-left text-red-500 hover:text-red-600 transition-colors"
                >
                  Logout
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />

      {/* Dashboard Modals */}
      <ActionModal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        title="New Folder"
        description="Create a new folder to organize your files."
        onConfirm={handleAddFolder}
        loading={actionLoading}
      >
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Folder Name</label>
          <input 
            type="text" 
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="e.g. Project Assets"
            className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
          />
        </div>
      </ActionModal>

      <ActionModal
        isOpen={isFileModalOpen}
        onClose={() => setIsFileModalOpen(false)}
        title="Add File"
        description="Upload a new file to your workspace."
        onConfirm={handleAddFile}
        loading={actionLoading}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">File Name</label>
            <input 
              type="text" 
              value={newFileName}
              onChange={(e) => setNewFileName(e.target.value)}
              placeholder="e.g. design-spec.pdf"
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Folder (Optional)</label>
            <select 
              value={newFileFolder}
              onChange={(e) => setNewFileFolder(e.target.value)}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
            >
              <option value="">No Folder</option>
              {folders.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          </div>
        </div>
      </ActionModal>

      <ActionModal
        isOpen={isNoteModalOpen}
        onClose={() => setIsNoteModalOpen(false)}
        title="New Note"
        description="Jot down your thoughts or project requirements."
        onConfirm={handleAddNote}
        loading={actionLoading}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Title</label>
            <input 
              type="text" 
              value={newNoteTitle}
              onChange={(e) => setNewNoteTitle(e.target.value)}
              placeholder="e.g. Meeting Notes"
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Content</label>
            <textarea 
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder="Start typing..."
              rows={4}
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all resize-none"
            />
          </div>
        </div>
      </ActionModal>

      <ActionModal
        isOpen={isMemberModalOpen}
        onClose={() => setIsMemberModalOpen(false)}
        title="Add Team Member"
        description="Invite someone to collaborate on your projects."
        onConfirm={handleAddMember}
        loading={actionLoading}
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Full Name</label>
            <input 
              type="text" 
              value={newMemberName}
              onChange={(e) => setNewMemberName(e.target.value)}
              placeholder="e.g. Sarah Connor"
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400">Role</label>
            <input 
              type="text" 
              value={newMemberRole}
              onChange={(e) => setNewMemberRole(e.target.value)}
              placeholder="e.g. Product Designer"
              className="w-full px-4 py-3 bg-zinc-50 border border-zinc-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>
        </div>
      </ActionModal>

      {/* Main Content */}
      {view === "dashboard" && user ? (
        <Dashboard 
          user={user}
          folders={folders}
          files={files}
          notes={notes}
          teamMembers={teamMembers}
          onAddFolder={() => setIsFolderModalOpen(true)}
          onAddFile={() => setIsFileModalOpen(true)}
          onAddNote={() => setIsNoteModalOpen(true)}
          onAddMember={() => setIsMemberModalOpen(true)}
          onDelete={handleDelete}
        />
      ) : (
        <>
          {/* Hero Section */}
      <section className="h-screen flex flex-col items-center justify-center text-center px-6 relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.05),transparent_50%)]" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8 relative inline-block"
          >
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-2xl overflow-hidden mx-auto bg-zinc-100">
              <img 
                src={profileImg} 
                alt="Profile" 
                className="w-full h-full object-cover object-top"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-2 -right-2 bg-accent text-white p-2 rounded-full shadow-lg">
              <Code2 size={20} />
            </div>
          </motion.div>

          <h1 className="font-display text-6xl md:text-8xl font-bold tracking-tight mb-6">
            Crafting Digital <span className="text-accent italic">Experiences</span>
          </h1>
          <p className="text-zinc-500 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Aspiring Web Developer focused on building clean, functional, and user-centric applications.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="#contact" className="bg-brand text-white px-8 py-4 rounded-full font-medium hover:shadow-lg transition-shadow">
              Get in touch
            </a>
            <a href="#about" className="border border-zinc-200 px-8 py-4 rounded-full font-medium hover:bg-zinc-50 transition-colors">
              Learn more
            </a>
          </div>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-zinc-400"
        >
          <ChevronDown size={32} />
        </motion.div>
      </section>

      {/* About Section */}
      <section id="about" className="section-padding bg-zinc-50">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            <div className="inline-block px-3 py-1 rounded-full bg-blue-100 text-blue-600 text-xs font-bold uppercase tracking-wider mb-6">
              About Me
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 tracking-tight">
              Driven by curiosity, powered by code.
            </h2>
            <div className="space-y-4 text-zinc-600 leading-relaxed">
              <p>
                Hello! I'm a passionate individual embarking on a journey to become a world-class Web Developer. My fascination with the web started with a simple "Hello World" and has since evolved into a deep-seated desire to build tools that solve real problems.
              </p>
              <p>
                I believe that good software is not just about writing code, but about understanding the people who use it. I'm currently honing my skills in modern web technologies, focusing on creating responsive and accessible interfaces.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-6 mt-10">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Layout className="text-accent" size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Frontend</h4>
                  <p className="text-xs text-zinc-500">React, Tailwind, Motion</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <Cpu className="text-accent" size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Backend</h4>
                  <p className="text-xs text-zinc-500">Node.js, Express</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl bg-zinc-100">
              <img 
                src={profileImg} 
                alt="Profile" 
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-6 -left-6 glass p-6 rounded-2xl shadow-xl max-w-[200px]">
              <div className="text-3xl font-bold text-accent mb-1">100%</div>
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Commitment to learning</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Goals Section */}
      <section id="goals" className="section-padding">
        <div className="max-w-4xl mx-auto text-center mb-16">
          <motion.div 
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            <div className="inline-block px-3 py-1 rounded-full bg-zinc-100 text-zinc-600 text-xs font-bold uppercase tracking-wider mb-6">
              My Journey
            </div>
            <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 tracking-tight">
              The Path to Mastery
            </h2>
            <p className="text-zinc-500 text-lg">
              Becoming a web developer is a marathon, not a sprint. Here are the milestones I'm working towards.
            </p>
          </motion.div>
        </div>

        <motion.div 
          variants={stagger}
          initial="initial"
          whileInView="animate"
          viewport={{ once: true }}
          className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8"
        >
          {[
            {
              icon: <Code2 className="text-blue-500" />,
              title: "Master the Fundamentals",
              desc: "Deep diving into JavaScript, CSS architecture, and semantic HTML to build a rock-solid foundation."
            },
            {
              icon: <Target className="text-orange-500" />,
              title: "Build Real Products",
              desc: "Moving beyond tutorials to build full-stack applications that solve actual user needs."
            },
            {
              icon: <Globe className="text-green-500" />,
              title: "Contribute to Open Source",
              desc: "Giving back to the community and learning from world-class engineers through collaboration."
            }
          ].map((goal, i) => (
            <motion.div 
              key={i}
              variants={fadeIn}
              className="p-8 rounded-3xl border border-zinc-100 hover:border-accent/20 hover:bg-zinc-50/50 transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                {goal.icon}
              </div>
              <h3 className="font-display font-bold text-xl mb-4">{goal.title}</h3>
              <p className="text-zinc-500 text-sm leading-relaxed">
                {goal.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="section-padding bg-zinc-900 text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-accent/10 blur-[120px] -z-0" />
        
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-16 relative z-10">
          <motion.div 
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
            variants={fadeIn}
          >
            <h2 className="font-display text-4xl md:text-6xl font-bold mb-8 tracking-tight">
              Let's build something <span className="text-accent italic">extraordinary</span> together.
            </h2>
            <p className="text-zinc-400 text-lg mb-12 max-w-md">
              Whether you have a question or just want to say hi, my inbox is always open.
            </p>
            
            <div className="space-y-6">
              <a href="mailto:25bcad17@kristujayanti.com" className="flex items-center gap-4 group">
                <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-accent transition-colors">
                  <Mail size={20} />
                </div>
                <div>
                  <div className="text-xs text-zinc-500 uppercase tracking-widest font-bold">Email</div>
                  <div className="text-lg font-medium">25bcad17@kristujayanti.com</div>
                </div>
              </a>
              <div className="flex gap-4 mt-10">
                <a href="https://github.com/" target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all">
                  <Github size={20} />
                </a>
                <a href="#" className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center hover:bg-white hover:text-black transition-all">
                  <Linkedin size={20} />
                </a>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white/5 backdrop-blur-xl p-8 md:p-12 rounded-3xl border border-white/10"
          >
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Name</label>
                  <input 
                    type="text" 
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full bg-white/5 border ${errors.name ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-colors`} 
                    placeholder="John Doe" 
                  />
                  {errors.name && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">{errors.name}</p>}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Email</label>
                  <input 
                    type="email" 
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full bg-white/5 border ${errors.email ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-colors`} 
                    placeholder="john@example.com" 
                  />
                  {errors.email && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">{errors.email}</p>}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-zinc-500">Message</label>
                <textarea 
                  name="message"
                  rows={4} 
                  value={formData.message}
                  onChange={handleChange}
                  className={`w-full bg-white/5 border ${errors.message ? 'border-red-500' : 'border-white/10'} rounded-xl px-4 py-3 focus:outline-none focus:border-accent transition-colors resize-none`} 
                  placeholder="Tell me about your project..."
                ></textarea>
                {errors.message && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">{errors.message}</p>}
              </div>
              <button 
                disabled={isSubmitting}
                className="w-full bg-accent text-white py-4 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : "Send Message"}
              </button>
              {submitStatus === "success" && (
                <p className="text-green-500 text-center text-sm font-bold">Message sent successfully!</p>
              )}
              {submitStatus === "error" && (
                <p className="text-red-500 text-center text-sm font-bold">Something went wrong. Please try again.</p>
              )}
            </form>
          </motion.div>
        </div>
      </section>
        </>
      )}

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-zinc-100 text-center text-zinc-400 text-sm">
        <p>© {new Date().getFullYear()} Developer Portfolio. Built with React & Tailwind.</p>
      </footer>
    </div>
  );
}
