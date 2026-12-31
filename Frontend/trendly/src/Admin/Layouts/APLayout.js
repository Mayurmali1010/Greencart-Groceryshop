import { useState } from "react";
import APSidebar from "../Components/APSlidebar";
import APHeader from "../Components/APHeader";
import "../../Assets/style/APLayout.css";
import { Outlet } from "react-router-dom";

function AdminPanel() {
  const [open, setOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 991 : true
  );

  const toggleSidebar = () => {
    setOpen((prev) => !prev);
  };

  const closeMobileSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth <= 991) {
      setOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Sidebar Backdrop */}
      {open && (
        <div
          className="ap-sb-overlay"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <APSidebar open={open} onNavigate={closeMobileSidebar} />

      {/* Header */}
      <APHeader open={open} toggle={toggleSidebar} />

      {/* Main Content */}
      <div className={`ap-shell ${open ? "" : "full"}`}>
        <Outlet />
      </div>
    </>
  );
}

export default AdminPanel;