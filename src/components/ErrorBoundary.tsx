import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'Đã xảy ra lỗi không mong muốn khi tải phiên học.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-xl p-8">
            <h1 className="font-display text-2xl font-semibold text-[#0F172A] mb-3">
              Đã có sự cố xảy ra
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed mb-6">
              Không thể hiển thị phiên học gần nhất của bạn. Vui lòng tải lại trang để tiếp tục học.
            </p>
            <p className="text-xs font-mono text-[#64748B] bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg p-3 mb-6 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
