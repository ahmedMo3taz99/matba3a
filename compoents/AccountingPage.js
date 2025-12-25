"use client";
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useRouter } from "next/navigation";

const AccountingPage = () => {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [purchaseRequests, setPurchaseRequests] = useState([]);
  const [selectedNotifications, setSelectedNotifications] = useState([]);
  const [customQuantities, setCustomQuantities] = useState({}); // للكميات المخصصة

  // التحقق من تسجيل الدخول
  useEffect(() => {
    const auth = localStorage.getItem("isAuthenticated");
    const role = localStorage.getItem("userRole");

    if (!auth || role !== "accounting") {
      router.push("/login");
    } else {
      setIsAuthenticated(true);
      loadNotifications();
      loadPurchaseRequests();
    }
  }, [router]);

  // تحميل الإشعارات
  const loadNotifications = () => {
    const stored = localStorage.getItem("accountingNotifications");
    if (stored) {
      const allNotifications = JSON.parse(stored);
      const unresolved = allNotifications.filter((n) => !n.resolved);
      setNotifications(unresolved);
    }
  };

  // تحميل طلبات الشراء
  const loadPurchaseRequests = () => {
    const stored = localStorage.getItem("purchaseRequests");
    if (stored) {
      setPurchaseRequests(JSON.parse(stored));
    }
  };

  // تحديد/إلغاء تحديد إشعار
  const toggleSelectNotification = (id) => {
    setSelectedNotifications((prev) => {
      if (prev.includes(id)) {
        return prev.filter((nId) => nId !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  // تحديد الكل
  const selectAll = () => {
    if (selectedNotifications.length === notifications.length) {
      setSelectedNotifications([]);
    } else {
      setSelectedNotifications(notifications.map((n) => n.id));
    }
  };

  // إنشاء طلب شراء
  const createPurchaseRequest = () => {
    if (selectedNotifications.length === 0) {
      alert("من فضلك حدد على الأقل إشعار واحد");
      return;
    }

    const selectedItems = notifications.filter((n) =>
      selectedNotifications.includes(n.id)
    );

    // التحقق من إدخال الكميات
    for (let item of selectedItems) {
      const qty = customQuantities[item.id];
      if (!qty || qty <= 0) {
        alert(`من فضلك أدخل كمية صحيحة لـ ${item.itemName || item.category}`);
        return;
      }
    }

    const newRequest = {
      id: Date.now(),
      items: selectedItems.map((item) => ({
        category: item.category,
        itemId: item.itemId, // ✅ المهم جداً
        itemName: item.itemName, // ✅ الاسم الكامل
        currentQuantity: item.quantity,
        minRequired: item.min,
        requestedQuantity: parseFloat(
          customQuantities[item.id] || item.min * 2
        ),
      })),
      date: new Date().toISOString(),
      status: "pending",
    };

    // حفظ الطلب
    const allRequests = [...purchaseRequests, newRequest];
    setPurchaseRequests(allRequests);
    localStorage.setItem("purchaseRequests", JSON.stringify(allRequests));

    // تحديث الإشعارات كمحلولة
    const allNotifications = JSON.parse(
      localStorage.getItem("accountingNotifications") || "[]"
    );
    selectedNotifications.forEach((id) => {
      const notification = allNotifications.find((n) => n.id === id);
      if (notification) {
        notification.resolved = true;
        notification.resolvedDate = new Date().toISOString();
      }
    });
    localStorage.setItem(
      "accountingNotifications",
      JSON.stringify(allNotifications)
    );

    // إعادة تحميل
    loadNotifications();
    setSelectedNotifications([]);
    setCustomQuantities({});
    alert("تم إنشاء طلب الشراء بنجاح! ✅");
  };

  // تصدير Excel وحفظ في المخزن تلقائياً
  const exportToExcel = (requestId) => {
    const request = purchaseRequests.find((r) => r.id === requestId);
    if (!request) return;

    // إنشاء محتوى CSV
    let csvContent = "التصنيف,الكمية الحالية,الحد الأدنى,الكمية المطلوبة\n";
    request.items.forEach((item) => {
      csvContent += `${item.category},${item.currentQuantity},${item.minRequired},${item.requestedQuantity}\n`;
    });

    // إنشاء وتنزيل الملف
    const blob = new Blob(["\ufeff" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `طلب_شراء_${new Date(request.date).toLocaleDateString("ar-EG")}.csv`
    );
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // 🔥 حفظ المشتريات في المخزن تلقائياً
    addPurchasesToWarehouse(request);

    // تحديث الحالة
    const updatedRequests = purchaseRequests.map((r) =>
      r.id === requestId ? { ...r, status: "exported" } : r
    );
    setPurchaseRequests(updatedRequests);
    localStorage.setItem("purchaseRequests", JSON.stringify(updatedRequests));

    alert("✅ تم تصدير الملف وإضافة المشتريات للمخزن تلقائياً!");
  };

  // دالة إضافة المشتريات للمخزن
  const addPurchasesToWarehouse = (request) => {
    // جلب المخزون الحالي
    const currentInventory = JSON.parse(
      localStorage.getItem("warehouseInventory") || "{}"
    );

    // إضافة الكميات المطلوبة لكل صنف
    request.items.forEach((item) => {
      const category = item.category;
      const itemId = item.itemId;

      if (currentInventory[category]) {
        // البحث عن الخامة بالـ ID
        const material = currentInventory[category].items.find(
          (m) => m.id === itemId
        );

        if (material) {
          // إضافة الكمية للخامة
          material.quantity += item.requestedQuantity;
        }
      }
    });

    // حفظ المخزون المحدث
    localStorage.setItem(
      "warehouseInventory",
      JSON.stringify(currentInventory)
    );

    // إنشاء سجل للمشتريات المنفذة
    const purchaseHistory = JSON.parse(
      localStorage.getItem("purchaseHistory") || "[]"
    );

    purchaseHistory.push({
      id: Date.now(),
      requestId: request.id,
      items: request.items,
      executedDate: new Date().toISOString(),
      executedBy: "الحسابات",
    });

    localStorage.setItem("purchaseHistory", JSON.stringify(purchaseHistory));
  };

  // حذف طلب
  const deleteRequest = (requestId) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطلب؟")) return;

    const updatedRequests = purchaseRequests.filter((r) => r.id !== requestId);
    setPurchaseRequests(updatedRequests);
    localStorage.setItem("purchaseRequests", JSON.stringify(updatedRequests));
  };

  // تسجيل الخروج
  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");
    router.push("/login");
  };

  if (!isAuthenticated) return <LoadingScreen>جاري التحميل...</LoadingScreen>;

  return (
    <Container>
      <Header>
        <HeaderTop>
          <Logo>💼</Logo>
          <Title>الحسابات - إدارة المشتريات</Title>
          <LogoutButton onClick={handleLogout}>تسجيل الخروج</LogoutButton>
        </HeaderTop>

        {notifications.length > 0 && (
          <AlertBanner>
            🔔 لديك {notifications.length} إشعار جديد يتطلب اتخاذ إجراء
          </AlertBanner>
        )}
      </Header>

      <MainContent>
        {/* قسم الإشعارات */}
        <Section>
          <SectionHeader>
            <SectionTitle>الإشعارات من المخزن</SectionTitle>
            {notifications.length > 0 && (
              <ActionButtons>
                <SelectAllButton onClick={selectAll}>
                  {selectedNotifications.length === notifications.length
                    ? "إلغاء تحديد الكل"
                    : "تحديد الكل"}
                </SelectAllButton>
                <CreateRequestButton
                  onClick={createPurchaseRequest}
                  disabled={selectedNotifications.length === 0}
                >
                  إنشاء طلب شراء ({selectedNotifications.length})
                </CreateRequestButton>
              </ActionButtons>
            )}
          </SectionHeader>

          {notifications.length === 0 ? (
            <EmptyState>
              <EmptyIcon>✅</EmptyIcon>
              <EmptyText>لا توجد إشعارات جديدة</EmptyText>
              <EmptySubtext>
                جميع الأصناف في المخزون ضمن الحد الآمن
              </EmptySubtext>
            </EmptyState>
          ) : (
            <NotificationsGrid>
              {notifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  $selected={selectedNotifications.includes(notification.id)}
                  onClick={() => toggleSelectNotification(notification.id)}
                >
                  <CheckBox
                    $checked={selectedNotifications.includes(notification.id)}
                  >
                    {selectedNotifications.includes(notification.id) && "✓"}
                  </CheckBox>
                  <NotificationContent>
                    <NotificationTitle>
                      {notification.itemName || notification.category}
                    </NotificationTitle>
                    <NotificationDetails>
                      <DetailRow>
                        <DetailLabel>الكمية الحالية:</DetailLabel>
                        <DetailValue $warning>
                          {notification.quantity}
                        </DetailValue>
                      </DetailRow>
                      <DetailRow>
                        <DetailLabel>الحد الأدنى:</DetailLabel>
                        <DetailValue>{notification.min}</DetailValue>
                      </DetailRow>
                    </NotificationDetails>
                    {selectedNotifications.includes(notification.id) && (
                      <QuantityInputGroup onClick={(e) => e.stopPropagation()}>
                        <QuantityLabel>الكمية المطلوبة:</QuantityLabel>
                        <QuantityInput
                          type="number"
                          min="1"
                          step="1"
                          placeholder={`مثال: ${notification.min * 2}`}
                          value={customQuantities[notification.id] || ""}
                          onChange={(e) =>
                            setCustomQuantities({
                              ...customQuantities,
                              [notification.id]: e.target.value,
                            })
                          }
                        />
                      </QuantityInputGroup>
                    )}
                    <NotificationDate>
                      📅{" "}
                      {new Date(notification.date).toLocaleDateString("ar-EG")}
                    </NotificationDate>
                  </NotificationContent>
                </NotificationCard>
              ))}
            </NotificationsGrid>
          )}
        </Section>

        {/* قسم طلبات الشراء */}
        <Section>
          <SectionHeader>
            <SectionTitle>طلبات الشراء</SectionTitle>
          </SectionHeader>

          {purchaseRequests.length === 0 ? (
            <EmptyState>
              <EmptyIcon>📋</EmptyIcon>
              <EmptyText>لا توجد طلبات شراء</EmptyText>
              <EmptySubtext>سيتم عرض الطلبات هنا بعد إنشائها</EmptySubtext>
            </EmptyState>
          ) : (
            <RequestsGrid>
              {purchaseRequests.map((request) => (
                <RequestCard key={request.id}>
                  <RequestHeader>
                    <RequestNumber>طلب رقم #{request.id}</RequestNumber>
                    <StatusBadge $status={request.status}>
                      {request.status === "pending"
                        ? "قيد الانتظار"
                        : "تم التصدير"}
                    </StatusBadge>
                  </RequestHeader>

                  <RequestDate>
                    📅 {new Date(request.date).toLocaleDateString("ar-EG")}
                  </RequestDate>

                  <ItemsList>
                    {request.items.map((item, index) => (
                      <RequestItem key={index}>
                        <ItemName>{item.itemName || item.category}</ItemName>
                        <ItemQuantities>
                          <QuantityTag $type="current">
                            حالي: {item.currentQuantity}
                          </QuantityTag>
                          <QuantityTag $type="requested">
                            مطلوب: {item.requestedQuantity}
                          </QuantityTag>
                        </ItemQuantities>
                      </RequestItem>
                    ))}
                  </ItemsList>

                  <RequestActions>
                    <ExportButton onClick={() => exportToExcel(request.id)}>
                      📥 تصدير Excel
                    </ExportButton>
                    <DeleteButton onClick={() => deleteRequest(request.id)}>
                      🗑️ حذف
                    </DeleteButton>
                  </RequestActions>
                </RequestCard>
              ))}
            </RequestsGrid>
          )}
        </Section>
      </MainContent>
    </Container>
  );
};

// Styled Components
const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, var(--bg-dark) 0%, var(--dark-gray) 100%);
  padding: 2rem;
`;

const LoadingScreen = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: var(--text-secondary);
`;

const Header = styled.header`
  margin-bottom: 2rem;
`;

const HeaderTop = styled.div`
  display: flex;
  align-items: center;
  gap: 1.5rem;
  margin-bottom: 1rem;
`;

const Logo = styled.div`
  font-size: 3rem;
`;

const Title = styled.h1`
  flex: 1;
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-light) 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
`;

const LogoutButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: var(--danger);
  color: var(--white);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: #dc2626;
    transform: translateY(-2px);
  }
`;

const AlertBanner = styled.div`
  padding: 1rem;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-dark) 100%
  );
  border-radius: 12px;
  color: var(--white);
  font-weight: 600;
  text-align: center;
  animation: slideIn 0.5s ease;

  @keyframes slideIn {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 2rem;
`;

const Section = styled.section`
  background: var(--bg-card);
  border-radius: 16px;
  padding: 2rem;
  border: 2px solid var(--border);
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--border);
  flex-wrap: wrap;
  gap: 1rem;
`;

const SectionTitle = styled.h2`
  font-size: 1.5rem;
  color: var(--primary);
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
`;

const SelectAllButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: var(--bg-dark);
  border: 2px solid var(--primary);
  color: var(--primary);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: var(--primary);
    color: var(--white);
  }
`;

const CreateRequestButton = styled.button`
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, var(--success) 0%, #059669 100%);
  color: var(--white);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(16, 185, 129, 0.4);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 4rem 2rem;
`;

const EmptyIcon = styled.div`
  font-size: 4rem;
  margin-bottom: 1rem;
`;

const EmptyText = styled.div`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const EmptySubtext = styled.div`
  color: var(--text-secondary);
`;

const NotificationsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1rem;
`;

const NotificationCard = styled.div`
  background: var(--bg-dark);
  padding: 1.5rem;
  border-radius: 12px;
  border: 2px solid
    ${(props) => (props.$selected ? "var(--primary)" : "var(--border)")};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  gap: 1rem;
  position: relative;

  &:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(246, 126, 9, 0.2);
  }
`;

const CheckBox = styled.div`
  width: 24px;
  height: 24px;
  border: 2px solid
    ${(props) => (props.$checked ? "var(--primary)" : "var(--border)")};
  border-radius: 6px;
  background: ${(props) => (props.$checked ? "var(--primary)" : "transparent")};
  color: var(--white);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
  transition: all 0.3s ease;
`;

const NotificationContent = styled.div`
  flex: 1;
`;

const NotificationTitle = styled.div`
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
`;

const NotificationDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const DetailLabel = styled.span`
  color: var(--text-secondary);
  font-size: 0.875rem;
`;

const DetailValue = styled.span`
  color: ${(props) =>
    props.$warning ? "var(--danger)" : "var(--text-primary)"};
  font-weight: 600;
`;

const NotificationDate = styled.div`
  font-size: 0.75rem;
  color: var(--text-muted);
`;

const QuantityInputGroup = styled.div`
  margin: 1rem 0 0.5rem 0;
  padding: 1rem;
  background: var(--medium-gray);
  border-radius: 8px;
  border: 2px solid var(--primary);
`;

const QuantityLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--primary);
  margin-bottom: 0.5rem;
`;

const QuantityInput = styled.input`
  width: 100%;
  padding: 0.75rem;
  background: var(--bg-dark);
  border: 2px solid var(--border);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;

  &:focus {
    border-color: var(--primary);
    box-shadow: 0 0 0 3px rgba(246, 126, 9, 0.1);
  }

  &::placeholder {
    color: var(--text-muted);
    font-weight: 400;
  }
`;

const RequestsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
`;

const RequestCard = styled.div`
  background: var(--bg-dark);
  padding: 1.5rem;
  border-radius: 12px;
  border: 2px solid var(--border);
  transition: all 0.3s ease;

  &:hover {
    border-color: var(--primary);
    transform: translateY(-2px);
  }
`;

const RequestHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const RequestNumber = styled.div`
  font-weight: 700;
  color: var(--primary);
`;

const StatusBadge = styled.span`
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${(props) =>
    props.$status === "pending"
      ? "rgba(251, 191, 36, 0.2)"
      : "rgba(16, 185, 129, 0.2)"};
  color: ${(props) =>
    props.$status === "pending" ? "var(--warning)" : "var(--success)"};
`;

const RequestDate = styled.div`
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 1rem;
`;

const ItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
`;

const RequestItem = styled.div`
  padding: 0.75rem;
  background: var(--medium-gray);
  border-radius: 8px;
`;

const ItemName = styled.div`
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
`;

const ItemQuantities = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const QuantityTag = styled.span`
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
  background: ${(props) =>
    props.$type === "current"
      ? "rgba(239, 68, 68, 0.2)"
      : "rgba(16, 185, 129, 0.2)"};
  color: ${(props) =>
    props.$type === "current" ? "var(--danger)" : "var(--success)"};
`;

const RequestActions = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--border);
`;

const ExportButton = styled.button`
  flex: 1;
  padding: 0.75rem 1rem;
  background: linear-gradient(
    135deg,
    var(--primary) 0%,
    var(--primary-dark) 100%
  );
  color: var(--white);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(246, 126, 9, 0.3);
  }
`;

const DeleteButton = styled.button`
  padding: 0.75rem 1rem;
  background: var(--danger-light);
  color: var(--danger);
  border-radius: 8px;
  font-weight: 600;
  transition: all 0.3s ease;

  &:hover {
    background: var(--danger);
    color: var(--white);
  }
`;

export default AccountingPage;
