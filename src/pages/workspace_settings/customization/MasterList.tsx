import PageTitle from "@/components/ui/custom/page-title";
import React from "react";
import { AppDispatch, RootState } from "@/store/store";
import { useDispatch, useSelector } from "react-redux";
import { setActiveView, setDetailView } from "@/store/sidebar/navigationSlice";
import { useNavigate } from "react-router-dom";
import masterConfig from "../../../data/configs/masterlist.json";
import { iconMap } from "@/utils/icon-map";
import AlertMessage from "@/components/ui/custom/alert";
import { Card, CardContent } from "@/components/ui/card";

const MasterList: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  const activeType = useSelector(
    (state: RootState) => state.navigation.masterListType
  );
  const activeView = useSelector(
    (state: RootState) => state.navigation.activeView
  );

  const { whistleblowerMasters, fraudMasters } = masterConfig;

  const dataList = activeType === 0 ? whistleblowerMasters : fraudMasters;

  const handleItemClick = (data: any) => {
    navigate(
      `/workspace-settings/master/masterlist/${data.name
        .toLowerCase()
        .replace(/\s+/g, "-")}`
    );
    dispatch(setActiveView(1));
    dispatch(
      setDetailView({
        title: data.name,
        parentRoute: "/workspace-settings/master/masterlist",
        parentTitle: "Masterlist",
      })
    );
  };

  return (
    <div className="p-2 h-full font-sans lg:max-w-[85%] mx-auto overflow-hidden">
      {activeView === 0 && (
        <div>
          <PageTitle>Masterlist</PageTitle>
          <AlertMessage variant="primary" className="mt-2">
            The Masterlist page provides a centralized view to manage and
            organize all key configuration items across modules.
          </AlertMessage>
          <div className="space-y-4 mt-5 overflow-y-auto h-[calc(100vh-28vh)] pr-4 pb-10">
            {dataList.map((data, index) => {
              const IconComponent = iconMap[data.icon];
              return (
                <Card
                  key={index}
                  className="cursor-pointer"
                  onClick={() => handleItemClick(data)}
                >
                  <CardContent className="p-4 flex gap-4">
                    <div
                      className="w-8 h-8 rounded-full text-white flex items-center justify-center mt-1"
                      style={{ backgroundColor: data.color }}
                    >
                      {IconComponent && <IconComponent size={18} />}
                    </div>
                    <div>
                      <h3 className="mb-1">{data.name}</h3>
                      <span className="block text-xs text-muted font-normal">
                        {data.desc}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MasterList;
