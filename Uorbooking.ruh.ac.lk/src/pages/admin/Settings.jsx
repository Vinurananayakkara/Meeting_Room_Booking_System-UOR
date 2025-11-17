import React from 'react';

const Settings = () => {
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-4 border-b">
          <p className="text-gray-600">Configure system settings and preferences.</p>
        </div>
        <div className="p-4">
          <div className="space-y-4">
            <div className="border-b pb-4">
              <h3 className="font-medium mb-2">General Settings</h3>
              <p className="text-sm text-gray-500">Configure general system settings</p>
            </div>
            <div className="border-b pb-4">
              <h3 className="font-medium mb-2">Email Notifications</h3>
              <p className="text-sm text-gray-500">Manage email notification preferences</p>
            </div>
            <div>
              <h3 className="font-medium mb-2">System Information</h3>
              <p className="text-sm text-gray-500">View system information and version</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
