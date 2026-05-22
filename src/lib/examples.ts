import { RealWorldExample } from '../types';

export const realWorldExamples: RealWorldExample[] = [
  {
    name: 'Cassandra',
    description:
      'Apache Cassandra uses consistent hashing to distribute data across nodes in a cluster. Each node is assigned multiple token ranges on the ring, and data is replicated to subsequent nodes.',
    nodes: ['cassandra-node-1', 'cassandra-node-2', 'cassandra-node-3', 'cassandra-node-4'],
    keys: ['user:1001', 'user:1002', 'order:5001', 'session:abc', 'product:xyz', 'cart:7890'],
    vnodeCount: 3,
  },
  {
    name: 'DynamoDB',
    description:
      'Amazon DynamoDB uses consistent hashing to distribute items across partitions. The partition key is hashed to determine which partition stores the item, enabling horizontal scaling.',
    nodes: ['partition-A', 'partition-B', 'partition-C'],
    keys: ['pk:customer-123', 'pk:order-456', 'pk:product-789', 'pk:inventory-321', 'pk:payment-654'],
    vnodeCount: 4,
  },
  {
    name: 'Redis Cluster',
    description:
      'Redis Cluster uses hash slots (16384 total) distributed across nodes. Keys are hashed using CRC16 and mapped to slots. When nodes are added/removed, only affected slots are migrated.',
    nodes: ['redis-primary-1', 'redis-primary-2', 'redis-primary-3'],
    keys: ['cache:session:1', 'cache:user:2', 'cache:product:3', 'rate:api:4', 'lock:resource:5'],
    vnodeCount: 2,
  },
  {
    name: 'Kafka Partitioning',
    description:
      'Apache Kafka uses a form of consistent hashing to assign messages to partitions. The message key is hashed to determine the partition, ensuring related messages land on the same partition.',
    nodes: ['broker-0', 'broker-1', 'broker-2'],
    keys: ['msg:user-events', 'msg:orders', 'msg:payments', 'msg:notifications', 'msg:analytics', 'msg:logs'],
    vnodeCount: 2,
  },
];
