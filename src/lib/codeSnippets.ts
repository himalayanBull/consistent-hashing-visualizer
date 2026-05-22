export const codeSnippets = {
  python: `import hashlib
from bisect import bisect_right

class ConsistentHash:
    def __init__(self, vnodes=3):
        self.vnodes = vnodes
        self.ring = {}       # hash -> node
        self.sorted_keys = []  # sorted hashes

    def _hash(self, key: str) -> int:
        return int(hashlib.md5(
            key.encode()
        ).hexdigest(), 16)

    def add_node(self, node: str):
        for i in range(self.vnodes):
            vnode_key = f"{node}#vnode{i}"
            h = self._hash(vnode_key)
            self.ring[h] = node
            self.sorted_keys.append(h)
        self.sorted_keys.sort()

    def remove_node(self, node: str):
        for i in range(self.vnodes):
            vnode_key = f"{node}#vnode{i}"
            h = self._hash(vnode_key)
            del self.ring[h]
            self.sorted_keys.remove(h)

    def get_node(self, key: str) -> str:
        if not self.ring:
            return None
        h = self._hash(key)
        idx = bisect_right(self.sorted_keys, h)
        if idx == len(self.sorted_keys):
            idx = 0  # wrap around
        return self.ring[self.sorted_keys[idx]]`,

  go: `package consistenthash

import (
    "crypto/md5"
    "encoding/binary"
    "fmt"
    "sort"
)

type ConsistentHash struct {
    vnodes    int
    ring      map[uint32]string
    sortedKeys []uint32
}

func New(vnodes int) *ConsistentHash {
    return &ConsistentHash{
        vnodes: vnodes,
        ring:   make(map[uint32]string),
    }
}

func (ch *ConsistentHash) hash(key string) uint32 {
    h := md5.Sum([]byte(key))
    return binary.BigEndian.Uint32(h[:4])
}

func (ch *ConsistentHash) AddNode(node string) {
    for i := 0; i < ch.vnodes; i++ {
        vkey := fmt.Sprintf("%s#vnode%d", node, i)
        h := ch.hash(vkey)
        ch.ring[h] = node
        ch.sortedKeys = append(ch.sortedKeys, h)
    }
    sort.Slice(ch.sortedKeys, func(i, j int) bool {
        return ch.sortedKeys[i] < ch.sortedKeys[j]
    })
}

func (ch *ConsistentHash) GetNode(key string) string {
    if len(ch.ring) == 0 {
        return ""
    }
    h := ch.hash(key)
    idx := sort.Search(len(ch.sortedKeys), func(i int) bool {
        return ch.sortedKeys[i] >= h
    })
    if idx == len(ch.sortedKeys) {
        idx = 0 // wrap around
    }
    return ch.ring[ch.sortedKeys[idx]]
}`,

  java: `import java.security.MessageDigest;
import java.util.*;

public class ConsistentHash {
    private final int vnodes;
    private final TreeMap<Long, String> ring = new TreeMap<>();

    public ConsistentHash(int vnodes) {
        this.vnodes = vnodes;
    }

    private long hash(String key) {
        try {
            MessageDigest md = MessageDigest.getInstance("MD5");
            byte[] digest = md.digest(key.getBytes());
            return ((long)(digest[0] & 0xFF) << 24)
                 | ((long)(digest[1] & 0xFF) << 16)
                 | ((long)(digest[2] & 0xFF) << 8)
                 | ((long)(digest[3] & 0xFF));
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    public void addNode(String node) {
        for (int i = 0; i < vnodes; i++) {
            String vnodeKey = node + "#vnode" + i;
            ring.put(hash(vnodeKey), node);
        }
    }

    public void removeNode(String node) {
        for (int i = 0; i < vnodes; i++) {
            String vnodeKey = node + "#vnode" + i;
            ring.remove(hash(vnodeKey));
        }
    }

    public String getNode(String key) {
        if (ring.isEmpty()) return null;
        long h = hash(key);
        // Find first node clockwise
        Map.Entry<Long, String> entry = ring.ceilingEntry(h);
        if (entry == null) {
            entry = ring.firstEntry(); // wrap around
        }
        return entry.getValue();
    }
}`,
};
