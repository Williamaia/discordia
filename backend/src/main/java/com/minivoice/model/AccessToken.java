package com.minivoice.model;

/**
 * In-memory access token. Tokens are never sent to the frontend as a list.
 */
public class AccessToken {

    private final String id;
    private final String value;
    private final boolean active;
    private final int usageLimit;
    private int currentUsers;

    public AccessToken(String id, String value, boolean active, int usageLimit) {
        this.id = id;
        this.value = value;
        this.active = active;
        this.usageLimit = usageLimit;
        this.currentUsers = 0;
    }

    public String getId() {
        return id;
    }

    public String getValue() {
        return value;
    }

    public boolean isActive() {
        return active;
    }

    public int getUsageLimit() {
        return usageLimit;
    }

    public int getCurrentUsers() {
        return currentUsers;
    }

    public synchronized boolean tryAcquire() {
        if (!active) {
            return false;
        }
        if (usageLimit > 0 && currentUsers >= usageLimit) {
            return false;
        }
        currentUsers++;
        return true;
    }

    public synchronized void release() {
        if (currentUsers > 0) {
            currentUsers--;
        }
    }
}
