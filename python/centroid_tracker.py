import numpy as np
from scipy.spatial import distance as dist
from collections import defaultdict, OrderedDict


class CentroidTracker:
    """
    Tracks detected faces using centroid-based tracking.
    Assigns unique IDs to faces and maintains tracking across frames.
    """
    
    def __init__(self, maxDisappeared=30, maxDistance=100):
        """
        Initialize the centroid tracker.
        
        Args:
            maxDisappeared: Max frames a face can disappear before being deregistered
            maxDistance: Max distance between centroids to be considered the same person
        """
        self.nextObjectID = 0
        self.objects = OrderedDict()
        self.disappeared = OrderedDict()
        self.maxDisappeared = maxDisappeared
        self.maxDistance = maxDistance
    
    def register(self, centroid):
        """Register a new object/face with a unique ID."""
        self.objects[self.nextObjectID] = centroid
        self.disappeared[self.nextObjectID] = 0
        self.nextObjectID += 1
    
    def deregister(self, objectID):
        """Deregister an object/face when it disappears."""
        del self.objects[objectID]
        del self.disappeared[objectID]
    
    def update(self, rects):
        """
        Update the tracker with new face detections.
        
        Args:
            rects: List of bounding boxes [x1, y1, x2, y2, ...] or list of (x, y) tuples
        
        Returns:
            Dictionary of {objectID: centroid}
        """
        # If no detections, increment disappeared counter
        if len(rects) == 0:
            for objectID in list(self.disappeared.keys()):
                self.disappeared[objectID] += 1
                if self.disappeared[objectID] > self.maxDisappeared:
                    self.deregister(objectID)
            return self.objects
        
        # Calculate centroids for detections
        inputCentroids = np.zeros((len(rects), 2))
        for i, rect in enumerate(rects):
            if len(rect) == 4:  # Bounding box format
                cX = (rect[0] + rect[2]) // 2
                cY = (rect[1] + rect[3]) // 2
            else:  # Centroid format
                cX, cY = rect
            inputCentroids[i] = [cX, cY]
        
        # If no tracked objects, register all
        if len(self.objects) == 0:
            for i in range(0, len(inputCentroids)):
                self.register(inputCentroids[i])
        else:
            # Match existing objects with new detections
            objectIDs = list(self.objects.keys())
            objectCentroids = np.array(list(self.objects.values()))
            
            # Compute distances between existing and new centroids
            D = dist.cdist(objectCentroids, inputCentroids)
            
            # Sort by smallest distance
            rows = D.min(axis=1).argsort()
            cols = D.argmin(axis=1)[rows]
            
            usedRows = set()
            usedCols = set()
            
            # Loop over sorted indices
            for (row, col) in zip(rows, cols):
                if col in usedCols or D[row, col] > self.maxDistance:
                    continue
                
                objectID = objectIDs[row]
                self.objects[objectID] = inputCentroids[col]
                self.disappeared[objectID] = 0
                
                usedRows.add(row)
                usedCols.add(col)
            
            # Register new detections
            unusedRows = set(range(0, D.shape[0])).difference(usedRows)
            unusedCols = set(range(0, D.shape[1])).difference(usedCols)
            
            if D.shape[0] >= D.shape[1]:
                for row in unusedRows:
                    self.deregister(objectIDs[row])
            else:
                for col in unusedCols:
                    self.register(inputCentroids[col])
        
        return self.objects
